import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Eye, RotateCw } from 'lucide-react';
import { ArtworkItem, readStorage, writeStorage } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface GachaSummonSectionProps {
  items: ArtworkItem[];
  onOpenViewer: (id: string) => void;
}

type Rarity = 'UR' | 'SSR' | 'SR';

interface PulledCard {
  uid: string;
  item: ArtworkItem;
  rarity: Rarity;
  revealed: boolean;
}

const GACHA_STORAGE_KEY = 'dimension_gacha_unlocked_v1';

function getRarity(item: ArtworkItem): Rarity {
  if (item.id.includes('banner-onepiece') || item.id.includes('banner-jjk') || item.id.includes('banner-frieren') || item.id.includes('char1-')) {
    return 'UR';
  }
  if (item.id.includes('poster-') || item.id.includes('banner-')) {
    return 'SSR';
  }
  return 'SR';
}

const RARITY_STYLES: Record<Rarity, { label: string; border: string; badge: string }> = {
  UR: {
    label: 'UR 传说',
    border: 'border-[#FF2A4B] shadow-[0_0_28px_rgba(255,42,75,0.45)]',
    badge: 'bg-gradient-to-r from-[#FF2A4B] via-[#E8FF2A] to-[#00F0FF] text-black',
  },
  SSR: {
    label: 'SSR 绝版',
    border: 'border-[#F59E0B] shadow-[0_0_22px_rgba(245,158,11,0.35)]',
    badge: 'bg-amber-400 text-black',
  },
  SR: {
    label: 'SR 典藏',
    border: 'border-[#00F0FF]/70 shadow-[0_0_18px_rgba(0,240,255,0.25)]',
    badge: 'bg-[#00F0FF] text-black',
  },
};

export function GachaSummonSection({ items, onOpenViewer }: GachaSummonSectionProps) {
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() =>
    readStorage(GACHA_STORAGE_KEY, [])
  );
  const [cards, setCards] = useState<PulledCard[]>([]);
  const [summoning, setSummoning] = useState<'none' | 'gold' | 'rainbow'>('none');

  const pull = (count: 1 | 5) => {
    if (items.length === 0) return;
    const picked: PulledCard[] = Array.from({ length: count }, (_, idx) => {
      const item = items[Math.floor(Math.random() * items.length)];
      return {
        uid: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        item,
        rarity: getRarity(item),
        revealed: false,
      };
    });

    const hasUr = picked.some((p) => p.rarity === 'UR');
    soundEngine.playGachaSfx(hasUr);
    setSummoning(hasUr ? 'rainbow' : 'gold');
    setCards([]);

    window.setTimeout(() => {
      setSummoning('none');
      setCards(picked);
    }, 620);
  };

  const revealCard = (uid: string) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.uid !== uid) return c;
        if (!c.revealed) {
          soundEngine.playClick();
          if (!unlockedIds.includes(c.item.id)) {
            const next = [...unlockedIds, c.item.id];
            setUnlockedIds(next);
            writeStorage(GACHA_STORAGE_KEY, next);
          }
        }
        return { ...c, revealed: true };
      })
    );
  };

  const revealAll = () => {
    soundEngine.playDomainSlash();
    const newlyUnlocked = [...unlockedIds];
    setCards((prev) =>
      prev.map((c) => {
        if (!newlyUnlocked.includes(c.item.id)) newlyUnlocked.push(c.item.id);
        return { ...c, revealed: true };
      })
    );
    setUnlockedIds(newlyUnlocked);
    writeStorage(GACHA_STORAGE_KEY, newlyUnlocked);
  };

  const progressPct = items.length > 0 ? Math.round((unlockedIds.length / items.length) * 100) : 0;

  return (
    <section
      id="gacha"
      className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--surface)]/45 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* Header + Collection Bar */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span className="-skew-x-12 bg-[var(--sig-volt)] px-1.5 py-0.5 font-jp text-[9px] font-black text-black">
                召喚
              </span>
              <span>HOLOGRAPHIC GACHA ALTAR // 次元全息卡池</span>
            </div>
            <h2 className="chromatic-title mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              次元召唤祭坛
            </h2>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="font-mono-code text-xs font-bold">
              图鉴解锁进度：{unlockedIds.length} / {items.length} ({progressPct}%)
            </div>
            <div className="h-2 w-52 overflow-hidden rounded-full border border-[var(--line)] bg-[var(--bg)]">
              <div
                className="h-full bg-gradient-to-r from-[var(--sig-crimson)] via-[var(--sig-volt)] to-[var(--sig-cyan)] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Summon Buttons */}
        <div className="mb-10 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => pull(1)}
            className="flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg)] px-5 py-2.5 text-xs font-extrabold transition hover:-translate-y-0.5 hover:border-[var(--sig-cyan)]"
          >
            <Sparkles className="h-4 w-4 text-[var(--sig-cyan)]" />
            <span>单抽召唤 (×1)</span>
          </button>

          <button
            type="button"
            onClick={() => pull(5)}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF2A4B] via-[#F59E0B] to-[#00F0FF] px-6 py-2.5 text-xs font-black text-black shadow-[0_0_26px_rgba(255,42,75,0.4)] transition hover:scale-105"
          >
            <Sparkles className="h-4 w-4" />
            <span>五连次元召唤 (×5)</span>
          </button>

          {cards.some((c) => !c.revealed) && (
            <button
              type="button"
              onClick={revealAll}
              className="flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--pill-bg)] px-4 py-2.5 text-xs font-bold transition hover:bg-[var(--pill-active-bg)] hover:text-[var(--pill-active-ink)]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>一键全翻</span>
            </button>
          )}
        </div>

        {/* Gacha Arena */}
        <div className="relative min-h-[320px] rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-8">
          {/* Meteor Summon Flash */}
          <AnimatePresence>
            {summoning !== 'none' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-2xl bg-black/90"
              >
                <div
                  className="h-3 w-[130%] rounded-full shadow-2xl"
                  style={{
                    background:
                      summoning === 'rainbow'
                        ? 'linear-gradient(90deg, #FF2A4B, #E8FF2A, #00F0FF, #A855F7)'
                        : 'linear-gradient(90deg, #F59E0B, #FEF08A, #FFFFFF)',
                    animation: 'meteor-beam 0.6s ease-out forwards',
                  }}
                />
                <div className="absolute font-display text-2xl font-extrabold tracking-[0.25em] text-white">
                  {summoning === 'rainbow' ? 'RAINBOW SUMMON!!' : 'SUMMONING...'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {cards.length === 0 && summoning === 'none' ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <RotateCw className="h-8 w-8 text-[var(--muted)] opacity-50" />
              <div className="mt-3 text-sm font-bold text-[var(--muted)]">
                点击上方「单抽召唤」或「五连次元召唤」，随机抽取 48 幅动漫全息典藏卡
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {cards.map((card, i) => {
                const st = RARITY_STYLES[card.rarity];
                return (
                  <motion.div
                    key={card.uid}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.06 }}
                    onClick={() => {
                      if (!card.revealed) {
                        revealCard(card.uid);
                      } else {
                        soundEngine.playLightboxOpen();
                        onOpenViewer(card.item.id);
                      }
                    }}
                    className="group relative aspect-[3/4] cursor-pointer"
                  >
                    {!card.revealed ? (
                      /* Card Back (Ornate Magic Circle) */
                      <motion.div
                        key="back"
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.03, y: -4 }}
                        className={`flex h-full w-full flex-col items-center justify-center rounded-xl border-2 bg-[#0D0D15] p-4 ${st.border}`}
                      >
                        <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-white/40">
                          <span className="font-jp text-xl font-black text-white/80">次元</span>
                        </div>
                        <span className="mt-4 font-mono-code text-[10px] tracking-widest text-white/70">
                          TAP TO FLIP
                        </span>
                      </motion.div>
                    ) : (
                      /* Card Front (Holographic Revealed Artwork) */
                      <motion.div
                        key="front"
                        initial={{ scaleX: 0.15, opacity: 0.4 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className={`relative h-full w-full overflow-hidden rounded-xl border-2 bg-black ${st.border}`}
                      >
                        <img
                          src={card.item.src}
                          alt={card.item.title}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        {card.rarity === 'UR' && (
                          <div className="holo-card-sheen pointer-events-none absolute inset-0 opacity-75" />
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30" />
                        <span
                          className={`absolute top-2.5 left-2.5 rounded px-2 py-0.5 font-mono-code text-[10px] font-black ${st.badge}`}
                        >
                          {st.label}
                        </span>
                        <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5">
                          <div className="font-mono-code text-[10px] text-white/70">
                            {card.item.seriesCn}
                          </div>
                          <div className="truncate text-xs font-extrabold text-white">
                            {card.item.title}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
