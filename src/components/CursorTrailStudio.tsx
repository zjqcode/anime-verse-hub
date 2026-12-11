import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trash2, Layers, Wind, Music } from 'lucide-react';
import { ArtworkItem, MoodFilter } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface CursorTrailStudioProps {
  items: ArtworkItem[];
  onOpenViewer: (id: string) => void;
}

interface TrailCard {
  uid: string;
  item: ArtworkItem;
  x: number;
  y: number;
  rot: number;
  scale: number;
  z: number;
}

const STUDIO_MOODS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: '全次元' },
  { id: 'shonen', label: '热血' },
  { id: 'dark', label: '暗黑' },
  { id: 'fantasy', label: '奇幻' },
  { id: 'music', label: '摇滚' },
];

export function CursorTrailStudio({ items, onOpenViewer }: CursorTrailStudioProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'flow' | 'collage'>('flow');
  const [mood, setMood] = useState<MoodFilter>('all');
  const [beatAuto, setBeatAuto] = useState(false);
  const [cards, setCards] = useState<TrailCard[]>([]);

  const lastSpawn = useRef({ x: -999, y: -999, time: 0, idx: 0, z: 10 });

  const pool = mood === 'all' ? items : items.filter((i) => i.mood === mood);
  const activePool = pool.length > 0 ? pool : items;

  // Fade out old cards automatically in 'flow' mode
  useEffect(() => {
    if (mode !== 'flow' || cards.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setCards((prev) => prev.filter((c) => now - Number(c.uid.split('-')[0]) < 1600));
    }, 180);
    return () => clearInterval(timer);
  }, [mode, cards.length]);

  // 117 BPM Beat-Synced Auto-Spawn when beatAuto is active
  useEffect(() => {
    if (!beatAuto) return;
    const intervalMs = Math.round((60 / 117) * 1000); // ~512ms per beat
    const timer = window.setInterval(() => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || activePool.length === 0) return;
      const x = rect.width * (0.18 + Math.random() * 0.64);
      const y = rect.height * (0.2 + Math.random() * 0.56);
      const item = activePool[lastSpawn.current.idx % activePool.length];
      lastSpawn.current.idx += 1;
      lastSpawn.current.z += 1;
      const now = Date.now();
      setCards((prev) => [
        ...prev.slice(-(mode === 'collage' ? 27 : 15)),
        {
          uid: `${now}-beat-${Math.random().toString(36).slice(2, 6)}`,
          item,
          x,
          y,
          rot: (Math.random() - 0.5) * 22,
          scale: 0.94 + Math.random() * 0.14,
          z: lastSpawn.current.z,
        },
      ]);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [beatAuto, activePool, mode]);

  const spawnAt = (clientX: number, clientY: number, vx = 0) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || activePool.length === 0) return;

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dist = Math.hypot(x - lastSpawn.current.x, y - lastSpawn.current.y);
    const now = Date.now();

    if (dist < 78 && now - lastSpawn.current.time < 120) return;

    lastSpawn.current.x = x;
    lastSpawn.current.y = y;
    lastSpawn.current.time = now;
    lastSpawn.current.z += 1;

    const item = activePool[lastSpawn.current.idx % activePool.length];
    lastSpawn.current.idx += 1;

    const rot = Math.max(-18, Math.min(18, vx * 0.45 + (Math.random() - 0.5) * 14));
    const card: TrailCard = {
      uid: `${now}-${Math.random().toString(36).slice(2, 6)}`,
      item,
      x,
      y,
      rot,
      scale: 0.92 + Math.random() * 0.16,
      z: lastSpawn.current.z,
    };

    setCards((prev) => {
      const limit = mode === 'collage' ? 28 : 16;
      return [...prev.slice(-(limit - 1)), card];
    });
  };

  const triggerBurst = () => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || activePool.length === 0) return;
    soundEngine.playDomainSlash();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const now = Date.now();

    const burstCards: TrailCard[] = Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2 + Math.random() * 0.35;
      const r = Math.min(rect.width, rect.height) * (0.2 + Math.random() * 0.22);
      const item = activePool[(lastSpawn.current.idx + i) % activePool.length];
      lastSpawn.current.z += 1;
      return {
        uid: `${now + i}-burst-${i}`,
        item,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r * 0.75,
        rot: (Math.random() - 0.5) * 26,
        scale: 0.9 + Math.random() * 0.2,
        z: lastSpawn.current.z,
      };
    });
    lastSpawn.current.idx += 9;
    setCards((prev) => [...prev.slice(-18), ...burstCards]);
  };

  return (
    <section
      id="trail-studio"
      className="relative border-t border-[var(--line)] bg-[var(--bg)] py-10 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span className="-skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[9px] font-black text-white">
                第弐幕
              </span>
              <span>04 // KINETIC KEY-FRAME TRAIL STUDIO</span>
            </div>
            <h2 className="chromatic-title mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
              原画暴走实验场 · 划动召唤次元画卷
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)]">
            {mode === 'flow'
              ? '移动鼠标或手指即可在画布上拖出流动残影 · 点击任意画面进入鉴赏'
              : '拼贴定格模式：尽情在画布上自由排布并定格属于你的二次元艺术墙'}
          </p>
        </div>

        {/* Interactive Canvas Arena */}
        <div
          ref={stageRef}
          onPointerMove={(e) => {
            if (e.buttons === 0 && e.pointerType === 'mouse') {
              spawnAt(e.clientX, e.clientY, e.movementX);
            } else if (e.pointerType !== 'mouse') {
              spawnAt(e.clientX, e.clientY, 0);
            }
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              spawnAt(e.clientX, e.clientY, 0);
            }
          }}
          className="relative h-[72vh] min-h-[460px] w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] select-none"
        >
          {/* Subtle Center Ghost Typography */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <div className="font-display text-4xl font-extrabold tracking-tight text-[var(--ink)] opacity-[0.07] sm:text-7xl">
              MOVE TO SUMMON
            </div>
            <div className="mt-2 font-mono-code text-xs tracking-[0.3em] text-[var(--muted)] opacity-50">
              划动屏幕 · 召唤二次元视觉残影
            </div>
          </div>

          {/* Spawned Artwork Cards */}
          <AnimatePresence>
            {cards.map((c) => (
              <motion.div
                key={c.uid}
                initial={{ opacity: 0, scale: 0.55, rotate: c.rot - 8 }}
                animate={{ opacity: 1, scale: c.scale, rotate: c.rot }}
                exit={{ opacity: 0, scale: 0.75, transition: { duration: 0.45 } }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playLightboxOpen();
                  onOpenViewer(c.item.id);
                }}
                style={{
                  left: c.x,
                  top: c.y,
                  zIndex: c.z,
                  transform: 'translate(-50%, -50%)',
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
              >
                <div className="relative h-44 w-32 overflow-hidden rounded-lg border border-white/25 bg-black shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-transform duration-200 group-hover:scale-110 sm:h-56 sm:w-40">
                  <img
                    src={c.item.src}
                    alt={c.item.title}
                    draggable={false}
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="pointer-events-none absolute top-1.5 left-1.5 bg-black/75 px-1.5 py-0.5 font-mono-code text-[8px] font-bold text-[var(--sig-volt)]">
                    KEY FRAME
                  </span>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <div className="truncate text-[10px] font-bold text-white">{c.item.seriesCn}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Bottom Floating Studio Control Pill */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-4 left-1/2 z-[999] flex max-w-[95%] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-[var(--line-strong)] bg-[var(--surface-glass)] px-3 py-1.5 backdrop-blur-xl sm:flex-nowrap sm:rounded-full"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('flow');
              }}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                mode === 'flow'
                  ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Wind className="h-3 w-3" />
              <span>流动残影</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('collage');
              }}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                mode === 'collage'
                  ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>拼贴定格</span>
            </button>

            <div className="mx-1 hidden h-4 w-px bg-[var(--line)] sm:block" />

            <div className="hidden items-center gap-1 sm:flex">
              {STUDIO_MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    mood === m.id
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mx-1 h-4 w-px bg-[var(--line)]" />

            <button
              type="button"
              onClick={() => {
                const next = !beatAuto;
                setBeatAuto(next);
                if (next && !soundEngine.getState().isPlaying) {
                  void soundEngine.play();
                }
              }}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                beatAuto
                  ? 'bg-[var(--sig-crimson)] text-white shadow-[0_0_14px_rgba(255,42,75,0.5)]'
                  : 'bg-[var(--pill-bg)] text-[var(--ink)] hover:bg-[var(--pill-active-bg)] hover:text-[var(--pill-active-ink)]'
              }`}
            >
              <Music className="h-3 w-3" />
              <span>{beatAuto ? '停止律动' : '节拍暴走'}</span>
            </button>

            <button
              type="button"
              onClick={triggerBurst}
              className="flex items-center gap-1 rounded-full bg-[var(--pill-bg)] px-3 py-1 text-xs font-bold text-[var(--ink)] transition hover:bg-[var(--pill-active-bg)] hover:text-[var(--pill-active-ink)]"
            >
              <Sparkles className="h-3 w-3" />
              <span>随机爆发</span>
            </button>

            <button
              type="button"
              onClick={() => setCards([])}
              title="清空画布"
              className="rounded-full p-1.5 text-[var(--muted)] transition hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
