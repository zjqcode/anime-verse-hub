import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Pause, ArrowUpRight } from 'lucide-react';
import { MoodFilter } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface AnimeMadStageProps {
  mood: MoodFilter;
  onChangeMood: (m: MoodFilter) => void;
  onActiveAccentChange?: (hex: string) => void;
  onOpenViewer: (artworkId: string) => void;
}

interface MadScene {
  id: string;
  seriesId: string;
  num: string;
  arc: string;
  titleCn: string;
  titleJp: string;
  titleEn: string;
  quote: string;
  sfx: string;
  banner: string;
  char: string;
  artworkId: string;
  accent: string;
  accent2: string;
  mood: Exclude<MoodFilter, 'all'>;
}

const MAD_SCENES: MadScene[] = [
  {
    id: 'mad-onepiece',
    seriesId: 'onepiece',
    num: '01',
    arc: 'SCENE 01 // 解放のドラム',
    titleCn: '海贼王 · 太阳神尼卡觉醒',
    titleJp: 'ワンピース',
    titleEn: 'ONE PIECE',
    quote: '人的梦想，是不会终结的！！',
    sfx: 'ドンドットット!!',
    banner: './images/anime/banner-onepiece.jpg',
    char: './images/anime/char-onepiece.jpg',
    artworkId: 'art-banner-onepiece',
    accent: '#FF2A4B',
    accent2: '#E8FF2A',
    mood: 'shonen',
  },
  {
    id: 'mad-jjk',
    seriesId: 'jjk',
    num: '02',
    arc: 'SCENE 02 // 渋谷事変・無量空処',
    titleCn: '咒术回战 · 天上天下唯我独尊',
    titleJp: '呪術廻戦',
    titleEn: 'JUJUTSU KAISEN',
    quote: '没事的，因为我是最强的。',
    sfx: '領域展開!!',
    banner: './images/anime/banner-jjk.jpg',
    char: './images/anime/char-jjk.jpg',
    artworkId: 'art-banner-jjk',
    accent: '#A855F7',
    accent2: '#00F0FF',
    mood: 'dark',
  },
  {
    id: 'mad-frieren',
    seriesId: 'frieren',
    num: '03',
    arc: 'SCENE 03 // 魂眠の地・蒼月草',
    titleCn: '葬送的芙莉莲 · 千年魔法使',
    titleJp: '葬送のフリーレン',
    titleEn: 'FRIEREN',
    quote: '只是区区十年的冒险，却让我开始想去了解人类。',
    sfx: 'ゾルトラーク!',
    banner: './images/anime/banner-frieren.jpg',
    char: './images/anime/char-frieren.jpg',
    artworkId: 'art-banner-frieren',
    accent: '#38BDF8',
    accent2: '#FACC15',
    mood: 'fantasy',
  },
  {
    id: 'mad-bocchi',
    seriesId: 'bocchi',
    num: '04',
    arc: 'SCENE 04 // STARRY LIVEHOUSE',
    titleCn: '孤独摇滚！ · 结束乐队爆裂独奏',
    titleJp: 'ぼっち・ざ・ろっく！',
    titleEn: 'BOCCHI THE ROCK!',
    quote: '只要不和任何人对上视线，我就是最强的吉他英雄！',
    sfx: 'ぎゅいーん!!',
    banner: './images/anime/banner-bocchi.jpg',
    char: './images/anime/char-bocchi.jpg',
    artworkId: 'art-banner-bocchi',
    accent: '#EC4899',
    accent2: '#00F0FF',
    mood: 'music',
  },
  {
    id: 'mad-demonslayer',
    seriesId: 'demonslayer',
    num: '05',
    arc: 'SCENE 05 // 無限城・ヒノカミ神楽',
    titleCn: '鬼灭之刃 · 刀光斩破黑夜',
    titleJp: '鬼滅の刃',
    titleEn: 'DEMON SLAYER',
    quote: '燃起心中的火焰吧，超越极限！',
    sfx: '全集中!!',
    banner: './images/anime/banner-demonslayer.jpg',
    char: './images/anime/char-demonslayer.jpg',
    artworkId: 'art-banner-demonslayer',
    accent: '#10B981',
    accent2: '#FF2A4B',
    mood: 'shonen',
  },
  {
    id: 'mad-chainsaw',
    seriesId: 'chainsaw',
    num: '06',
    arc: 'SCENE 06 // 東京公安・CHAINSAW',
    titleCn: '链锯人 · 引擎轰鸣血雾',
    titleJp: 'チェンソーマン',
    titleEn: 'CHAINSAW MAN',
    quote: '拉响胸口拉环的瞬间，管你什么恶魔统统撕碎！',
    sfx: 'ズバァッ!!',
    banner: './images/anime/banner-chainsaw.jpg',
    char: './images/anime/char-chainsaw.jpg',
    artworkId: 'art-banner-chainsaw',
    accent: '#DC2626',
    accent2: '#E8FF2A',
    mood: 'dark',
  },
  {
    id: 'mad-aot',
    seriesId: 'aot',
    num: '07',
    arc: 'SCENE 07 // 自由の翼・立体機動',
    titleCn: '进击的巨人 · 献出心脏',
    titleJp: '進撃の巨人',
    titleEn: 'ATTACK ON TITAN',
    quote: '选择不会让自己后悔的那一条路吧！',
    sfx: '駆逐!!',
    banner: './images/anime/banner-aot.jpg',
    char: './images/anime/char-aot.jpg',
    artworkId: 'art-banner-aot',
    accent: '#84CC16',
    accent2: '#FF2A4B',
    mood: 'dark',
  },
  {
    id: 'mad-eva',
    seriesId: 'eva',
    num: '08',
    arc: 'SCENE 08 // EVANGELION・AT-FIELD',
    titleCn: '新世纪福音战士 · 赤红二号机',
    titleJp: '新世紀エヴァンゲリオン',
    titleEn: 'EVANGELION',
    quote: '不能逃避，不能逃避——看好了！',
    sfx: 'AT-FIELD!!',
    banner: './images/anime/banner-eva.jpg',
    char: './images/anime/char-eva.jpg',
    artworkId: 'art-banner-eva',
    accent: '#EF4444',
    accent2: '#00F0FF',
    mood: 'dark',
  },
];

const COMPACT_MOODS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: '全次元' },
  { id: 'shonen', label: '热血' },
  { id: 'dark', label: '暗黑' },
  { id: 'fantasy', label: '奇幻' },
  { id: 'music', label: '摇滚' },
];

export function AnimeMadStage({
  mood,
  onChangeMood,
  onActiveAccentChange,
  onOpenViewer,
}: AnimeMadStageProps) {
  const scenes =
    mood === 'all'
      ? MAD_SCENES
      : MAD_SCENES.filter((s) => s.mood === mood).length > 0
      ? MAD_SCENES.filter((s) => s.mood === mood)
      : MAD_SCENES;

  const [idx, setIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setIdx(0);
  }, [mood]);

  const current = scenes[idx % scenes.length] || scenes[0];

  useEffect(() => {
    onActiveAccentChange?.(current.accent);
  }, [current.accent, onActiveAccentChange]);

  const goPrev = useCallback(() => {
    soundEngine.playClick();
    setIdx((i) => (i - 1 + scenes.length) % scenes.length);
  }, [scenes.length]);

  const goNext = useCallback(() => {
    soundEngine.playClick();
    setIdx((i) => (i + 1) % scenes.length);
  }, [scenes.length]);

  // Smooth 6s scenic cross-fade rotation (calm on eyes, no strobing)
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setIdx((i) => (i + 1) % scenes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [autoPlay, scenes.length]);

  return (
    <section
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setParallax({ x: nx * 20, y: ny * 12 });
      }}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-black pt-14 select-none"
    >
      {/* Plane 1: Smooth Full-Bleed Widescreen Cross-Fade Backdrop */}
      <AnimatePresence mode="sync">
        <motion.div
          key={`bg-${current.id}`}
          initial={{ scale: 1.06, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={current.banner}
            alt={current.titleCn}
            decoding="sync"
            style={{
              transform: `translate3d(${(-parallax.x * 0.5).toFixed(1)}px, ${(-parallax.y * 0.5).toFixed(
                1
              )}px, 0) scale(1.05)`,
            }}
            className="h-full w-full object-cover brightness-[0.82] contrast-105 transition-transform duration-300"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 65% 45%, ${current.accent}2e 0%, rgba(5,5,9,0.74) 74%)`,
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Soft Radial Speedlines (translucent, static) */}
      <div
        aria-hidden="true"
        className="speedlines-subtle pointer-events-none absolute inset-0 opacity-35"
      />

      {/* Plane 2: Giant Masked Japanese Typography BEHIND Foreground Character */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={`jp-${current.id}`}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 0.14, x: parallax.x * 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-jp text-[18vw] leading-none font-black tracking-tighter whitespace-nowrap text-white"
            style={{
              textShadow: `-4px 0 0 ${current.accent}, 4px 0 0 ${current.accent2}`,
            }}
          >
            {current.titleJp}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Plane 3: Crisp Foreground Character Cut-In (Right Side Desktop) */}
      <AnimatePresence mode="sync">
        <motion.div
          key={`char-${current.id}`}
          initial={{ x: 24, opacity: 0 }}
          animate={{ x: parallax.x * 0.75, y: parallax.y * 0.45, opacity: 1 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => {
            soundEngine.playLightboxOpen();
            onOpenViewer(current.artworkId);
          }}
          data-cursor="view"
          className="pointer-events-auto absolute right-[4%] bottom-[13%] z-20 hidden h-[64vh] w-[26vw] max-w-[380px] min-w-[240px] cursor-pointer overflow-hidden rounded-xl border-2 border-white/30 shadow-[0_32px_90px_rgba(0,0,0,0.85)] md:block"
          style={{
            clipPath: 'polygon(8% 0, 100% 0, 92% 100%, 0 100%)',
          }}
        >
          <img
            src={current.char}
            alt={current.titleCn}
            decoding="sync"
            className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-15 mix-blend-color"
            style={{ backgroundColor: current.accent }}
          />
          <span
            className="absolute right-4 bottom-3 rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-black text-black"
            style={{ backgroundColor: current.accent2 }}
          >
            {current.sfx}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Top Cinema Letterbox Bar + Mood Chips (< xl) */}
      <div className="relative z-30 flex h-9 items-center justify-between gap-2 border-b border-white/10 bg-black/80 px-3 sm:h-11 sm:px-8">
        <div className="flex shrink-0 items-center gap-2 font-mono-code text-[10px] tracking-[0.16em] text-white/75 uppercase">
          <span
            className="shrink-0 whitespace-nowrap -skew-x-12 px-1.5 py-0.5 font-jp text-[9px] font-black text-black"
            style={{ backgroundColor: current.accent2 }}
          >
            高燃剧场
          </span>
          <span className="hidden truncate sm:inline">{current.arc}</span>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 xl:hidden">
          {COMPACT_MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeMood(m.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                mood === m.id ? 'bg-white text-black' : 'text-white/65 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="hidden font-mono-code text-[10px] text-white/60 xl:block">
          ANIME VISUAL STAGE · 悬停视差互动 / 点击右侧立绘进入高清鉴赏
        </div>
      </div>

      {/* Center-Left Kinetic Editorial Typography & Subtitle */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-4 pb-6 sm:px-8 sm:pb-10">
        <div className="max-w-2xl">
          <motion.div
            key={`sfx-${current.id}`}
            initial={{ x: -16, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="mb-2 inline-flex items-center gap-2"
          >
            <span
              className="-skew-x-12 px-2.5 py-0.5 font-jp text-xs font-black text-white shadow-lg"
              style={{ backgroundColor: current.accent }}
            >
              {current.sfx}
            </span>
            <span className="font-mono-code text-xs tracking-[0.25em] text-white/75">
              {current.titleEn}
            </span>
          </motion.div>

          <motion.h1
            key={`title-${current.id}`}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-3xl leading-[1.06] font-extrabold tracking-tight text-white sm:text-6xl"
            style={{
              textShadow: `-2px 0 0 ${current.accent}, 2px 0 0 ${current.accent2}`,
            }}
          >
            {current.titleCn}
          </motion.h1>

          <motion.p
            key={`quote-${current.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-2 font-serif-sc text-sm font-bold text-white/90 sm:text-xl"
          >
            「{current.quote}」
          </motion.p>
        </div>
      </div>

      {/* Bottom Calm Cinema Controls + 8-Scene Selector */}
      <div className="relative z-30 border-t border-white/15 bg-black/85 px-4 py-3 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
          {/* Scene Switcher Controls */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={goPrev}
              className="flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>上一幕</span>
            </button>

            <button
              type="button"
              onClick={goNext}
              className="flex items-center gap-1 rounded-full bg-[var(--sig-crimson)] px-3.5 py-1.5 text-[11px] font-black text-white shadow-[0_0_14px_rgba(255,42,75,0.3)] transition hover:opacity-90"
            >
              <span>下一幕</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                autoPlay
                  ? 'border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#00F0FF]'
                  : 'border-white/20 text-white/60 hover:text-white'
              }`}
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span className="hidden sm:inline">{autoPlay ? '自动轮播' : '已暂停'}</span>
              <span className="sm:hidden">{autoPlay ? '轮播' : '暂停'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playLightboxOpen();
                onOpenViewer(current.artworkId);
              }}
              className="flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-black text-black transition hover:opacity-90"
            >
              <span>进入高清鉴赏</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 8-Scene Selector Pills */}
          <div className="flex items-center gap-1.5">
            {scenes.map((sc, sIdx) => {
              const active = sIdx === idx % scenes.length;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setIdx(sIdx);
                  }}
                  title={sc.titleCn}
                  className={`flex h-6 items-center justify-center rounded px-1.5 font-mono-code text-[10px] font-bold transition ${
                    active
                      ? 'bg-white text-black'
                      : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {sc.num}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
