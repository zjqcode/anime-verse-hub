import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface UltimateMove {
  id: 'luffy' | 'gojo' | 'frieren' | 'bocchi' | 'tanjiro' | 'denji';
  charName: string;
  series: string;
  moveCn: string;
  moveJp: string;
  sfx: string;
  quote: string;
  portrait: string;
  banner: string;
  accent: string;
  accent2: string;
}

const ULTIMATES: UltimateMove[] = [
  {
    id: 'luffy',
    charName: '蒙奇·D·路飞',
    series: '海贼王',
    moveCn: '五档 · 解放之鼓',
    moveJp: 'ギア5 // 解放のドラム',
    sfx: 'ドンドットット!!',
    quote: '最高地点到达！这就是我最自由的姿态！！',
    portrait: './images/anime/char-onepiece.jpg',
    banner: './images/anime/banner-onepiece.jpg',
    accent: '#FF2A4B',
    accent2: '#E8FF2A',
  },
  {
    id: 'gojo',
    charName: '五条悟',
    series: '咒术回战',
    moveCn: '领域展开 · 无量空处',
    moveJp: '領域展開 // 無量空処',
    sfx: '無量空処',
    quote: '在无限的信息洪流里，好好体会吧。',
    portrait: './images/anime/char-jjk.jpg',
    banner: './images/anime/banner-jjk.jpg',
    accent: '#A855F7',
    accent2: '#00F0FF',
  },
  {
    id: 'frieren',
    charName: '芙莉莲',
    series: '葬送的芙莉莲',
    moveCn: '苍月花海 · 葬送魔法',
    moveJp: 'ゾルトラーク // 蒼月草',
    sfx: 'ゾルトラーク!!',
    quote: '站在你面前的，可是活了千年的魔法使。',
    portrait: './images/anime/char-frieren.jpg',
    banner: './images/anime/banner-frieren.jpg',
    accent: '#38BDF8',
    accent2: '#FACC15',
  },
  {
    id: 'bocchi',
    charName: '后藤一里',
    series: '孤独摇滚！',
    moveCn: '社恐过载 · 吉他暴走',
    moveJp: 'ぼっち暴走 // STARRY',
    sfx: 'ぴぎゃああ!!',
    quote: '只要不看观众的眼睛……我就还能弹下去！！',
    portrait: './images/anime/char-bocchi.jpg',
    banner: './images/anime/banner-bocchi.jpg',
    accent: '#EC4899',
    accent2: '#00F0FF',
  },
  {
    id: 'tanjiro',
    charName: '灶门炭治郎',
    series: '鬼灭之刃',
    moveCn: '火之神神乐 · 圆舞',
    moveJp: 'ヒノカミ神楽 // 円舞',
    sfx: '全集中・常中!!',
    quote: '把心燃烧起来，用这一刀斩破漫漫长夜！！',
    portrait: './images/anime/char-demonslayer.jpg',
    banner: './images/anime/banner-demonslayer.jpg',
    accent: '#10B981',
    accent2: '#FF2A4B',
  },
  {
    id: 'denji',
    charName: '电次',
    series: '链锯人',
    moveCn: '引擎拉环 · 链锯暴走',
    moveJp: 'チェンソー // 全開起動',
    sfx: 'ヴゥゥゥン!!',
    quote: '老子的胸口拉环一拉，管你什么恶魔统统锯碎！',
    portrait: './images/anime/char-chainsaw.jpg',
    banner: './images/anime/banner-chainsaw.jpg',
    accent: '#DC2626',
    accent2: '#E8FF2A',
  },
];

export function UltimateCutInSection() {
  const [activeUlt, setActiveUlt] = useState<UltimateMove | null>(null);

  useEffect(() => {
    if (!activeUlt) return;
    const t = window.setTimeout(() => setActiveUlt(null), 1900);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveUlt(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [activeUlt]);

  const launch = (u: UltimateMove) => {
    soundEngine.playUltimateSfx(u.id);
    setActiveUlt(u);
  };

  return (
    <section
      id="ultimates"
      className="relative overflow-hidden border-t border-[var(--line)] py-16 sm:py-24"
    >
      <div className="halftone-stage pointer-events-none absolute inset-0 opacity-[0.04]" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span className="-skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[9px] font-black text-white">
                奥義
              </span>
              <span>ULTIMATE CUT-IN TRIGGER // 点击发动全屏必杀技</span>
            </div>
            <h2 className="chromatic-title mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              奥义必杀发动台
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)] sm:text-sm">
            点击任意角色，全屏触发专属动漫 Cut-In 特写与作画特效
          </p>
        </div>

        {/* 6 Bold Slanted Anime Ultimate Trigger Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ULTIMATES.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => launch(u)}
              className="group relative flex h-44 cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-black text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/50"
            >
              {/* Banner backdrop */}
              <img
                src={u.banner}
                alt={u.charName}
                className="absolute inset-0 h-full w-full object-cover opacity-40 transition-all duration-500 group-hover:scale-110 group-hover:opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/70 to-transparent" />

              {/* Slanted Right Character Cut-In */}
              <div
                className="relative ml-auto h-full w-36 shrink-0 overflow-hidden transition-transform duration-500 group-hover:scale-105"
                style={{ clipPath: 'polygon(18% 0, 100% 0, 100% 100%, 0 100%)' }}
              >
                <img
                  src={u.portrait}
                  alt={u.charName}
                  className="h-full w-full object-cover object-top"
                />
                <div
                  className="absolute inset-0 opacity-35 mix-blend-color"
                  style={{ backgroundColor: u.accent }}
                />
              </div>

              {/* Left Text Info */}
              <div className="absolute inset-y-0 left-0 flex w-[68%] flex-col justify-between p-4">
                <div>
                  <span
                    className="inline-block -skew-x-12 px-2 py-0.5 font-mono-code text-[10px] font-black text-black"
                    style={{ backgroundColor: u.accent2 }}
                  >
                    {u.series}
                  </span>
                  <div className="mt-2 font-jp text-[11px] font-bold text-white/65">{u.moveJp}</div>
                  <h3 className="mt-0.5 text-lg font-extrabold text-white">{u.moveCn}</h3>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white/80">{u.charName}</span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black text-white shadow-lg transition-transform group-hover:scale-105"
                    style={{ backgroundColor: u.accent }}
                  >
                    <Zap className="h-3 w-3" />
                    发动奥义
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Anime Ultimate Cut-In Overlay */}
      {createPortal(
        <AnimatePresence>
          {activeUlt && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveUlt(null)}
              className="fixed inset-0 z-[9400] flex cursor-pointer items-center justify-center overflow-hidden bg-black/92 text-white select-none"
            >
              {/* Radial Speedlines + Move Aura */}
              <div className="speedlines-subtle pointer-events-none absolute inset-0 opacity-90" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${activeUlt.accent}55 0%, ${activeUlt.accent2}22 40%, transparent 72%)`,
                }}
              />

              {/* Move-Specific Visual FX */}
              {activeUlt.id === 'gojo' && (
                <motion.div
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: 2.2, opacity: [0, 0.9, 0] }}
                  transition={{ duration: 1.6 }}
                  className="pointer-events-none absolute h-80 w-80 rounded-full border-4 border-[#00F0FF] shadow-[0_0_90px_#A855F7]"
                />
              )}
              {activeUlt.id === 'frieren' && (
                <motion.div
                  initial={{ rotate: 0, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 180, scale: 1.4, opacity: 0.85 }}
                  transition={{ duration: 1.5 }}
                  className="pointer-events-none absolute h-[440px] w-[440px] rounded-full border-2 border-dashed border-[#38BDF8]/70 shadow-[0_0_60px_#38BDF8]"
                />
              )}
              {(activeUlt.id === 'tanjiro' || activeUlt.id === 'denji' || activeUlt.id === 'luffy') && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1.4 }}
                  transition={{ duration: 0.32 }}
                  className="pointer-events-none absolute h-2.5 w-[150vw] -rotate-[18deg] bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_50px_#FF2A4B]"
                />
              )}

              {/* Slanted Full-Width Character Cut-In Banner */}
              <motion.div
                initial={{ x: '-100%', skewX: -8 }}
                animate={{ x: '0%', skewX: -8 }}
                exit={{ x: '100%', skewX: -8 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex w-[112%] items-center justify-between overflow-hidden border-y-4 bg-black/90 px-8 py-6 sm:px-20 sm:py-10"
                style={{ borderColor: activeUlt.accent }}
              >
                <img
                  src={activeUlt.banner}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="relative z-10 max-w-2xl skew-x-[8deg]">
                  <div
                    className="inline-block px-3 py-0.5 font-mono-code text-xs font-black text-black"
                    style={{ backgroundColor: activeUlt.accent2 }}
                  >
                    {activeUlt.moveJp}
                  </div>
                  <div
                    className="mt-2 font-jp text-4xl font-black italic tracking-tight sm:text-6xl"
                    style={{
                      textShadow: `-4px 0 0 ${activeUlt.accent}, 4px 0 0 ${activeUlt.accent2}`,
                    }}
                  >
                    {activeUlt.sfx}
                  </div>
                  <div className="mt-2 text-lg font-extrabold sm:text-2xl">
                    {activeUlt.charName} · {activeUlt.moveCn}
                  </div>
                  <p className="mt-1 font-serif-sc text-sm text-white/85 sm:text-base">
                    「{activeUlt.quote}」
                  </p>
                </div>

                {/* Right Character Cut-In Portrait */}
                <div className="relative z-10 hidden h-52 w-40 shrink-0 skew-x-[8deg] overflow-hidden rounded-lg border-2 border-white/60 shadow-2xl sm:block">
                  <img
                    src={activeUlt.portrait}
                    alt={activeUlt.charName}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </motion.div>

              <div className="fixed bottom-6 font-mono-code text-[11px] tracking-widest text-white/60">
                CLICK ANYWHERE TO CONTINUE
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}
