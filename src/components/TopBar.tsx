import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Volume2, VolumeX, Plus, Sparkles, Play, Pause, Upload } from 'lucide-react';
import { GalleryEngine, MoodFilter, SurfaceMode } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface TopBarProps {
  engine: GalleryEngine;
  onChangeEngine: (e: GalleryEngine) => void;
  mood: MoodFilter;
  onChangeMood: (m: MoodFilter) => void;
  surface: SurfaceMode;
  onToggleSurface: () => void;
  onOpenDrawer: () => void;
  activeAccentHex: string;
}

const ENGINES: { id: GalleryEngine; num: string; label: string; shortLabel: string }[] = [
  { id: 'mad', num: '00', label: '高燃剧场', shortLabel: '剧场' },
  { id: 'orbital', num: '01', label: '3D 环幕', shortLabel: '环幕' },
  { id: 'canvas', num: '02', label: '无限画布', shortLabel: '画布' },
  { id: 'accordion', num: '03', label: '刀光分镜', shortLabel: '分镜' },
];

const MOODS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: '全次元' },
  { id: 'shonen', label: '热血' },
  { id: 'dark', label: '暗黑' },
  { id: 'fantasy', label: '奇幻' },
  { id: 'music', label: '摇滚' },
];

export function TopBar({
  engine,
  onChangeEngine,
  mood,
  onChangeMood,
  surface,
  onToggleSurface,
  onOpenDrawer,
  activeAccentHex,
}: TopBarProps) {
  const [soundState, setSoundState] = useState(soundEngine.getState());
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);
  const [bars, setBars] = useState([0.35, 0.7, 0.5, 0.85]);
  const audioFileRef = useRef<HTMLInputElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    soundEngine.setSfxEnabled(true);
    return soundEngine.subscribe(() => setSoundState(soundEngine.getState()));
  }, []);

  // Animate mini 4-bar equalizer when NIGHT DANCER is playing
  useEffect(() => {
    if (!soundState.isPlaying) return;
    let raf = 0;
    const tick = () => {
      const spec = soundEngine.getSpectrum();
      if (spec && spec.length >= 16) {
        setBars([
          Math.max(0.2, spec[1] / 255),
          Math.max(0.25, spec[4] / 255),
          Math.max(0.2, spec[8] / 255),
          Math.max(0.25, spec[12] / 255),
        ]);
      } else {
        const beat = soundEngine.getBeatEnergy();
        setBars([
          0.3 + beat * 0.65,
          0.5 + beat * 0.45,
          0.25 + beat * 0.7,
          0.4 + beat * 0.55,
        ]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [soundState.isPlaying]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-50 h-14 border-b border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-1.5 px-2.5 sm:gap-3 sm:px-8">
        {/* Left: Signature Tokyo Shonen Brand Mark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex shrink-0 items-center gap-2 text-left text-[var(--ink)]"
        >
          <span className="hidden -skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[10px] font-black text-white sm:inline-block">
            次元
          </span>
          <span className="chromatic-title font-display text-[10px] font-extrabold tracking-[0.04em] sm:text-lg sm:tracking-[0.14em]">
            DIMENSION
          </span>
        </button>

        {/* Center: Primary 3-in-1 Gallery Engine Switcher + Anchor Links */}
        <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="flex items-center rounded-full border border-[var(--line)] bg-[var(--pill-bg)] p-0.5">
            {ENGINES.map((item) => {
              const active = engine === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeEngine(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1 text-[10px] font-bold transition-all sm:gap-1 sm:px-2.5 sm:text-xs ${
                    active
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="hidden font-mono-code text-[10px] opacity-65 sm:inline">{item.num}</span>
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTo('trail-studio')}
            className="hidden items-center gap-1 px-2 py-1 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--ink)] lg:inline-flex"
          >
            <Sparkles className="h-3 w-3" />
            <span>残影</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('ultimates')}
            className="hidden px-2 py-1 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--sig-crimson)] lg:inline-flex"
          >
            <span>奥义台</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('gacha')}
            className="hidden px-2 py-1 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--sig-volt)] lg:inline-flex"
          >
            <span>召唤抽卡</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('spotlight')}
            className="hidden px-2 py-1 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--ink)] xl:inline-flex"
          >
            <span>角色</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('danmaku')}
            className="hidden px-2 py-1 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--sig-cyan)] xl:inline-flex"
          >
            <span>弹幕</span>
          </button>
        </nav>

        {/* Right: Mood Filter (Desktop), NIGHT DANCER Audio Pill, Ink/Paper, Expand (+) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-1 xl:flex">
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEngine.playHover();
                  onChangeMood(m.id);
                }}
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

          {/* NIGHT DANCER Music Pill & Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSoundMenuOpen((v) => !v)}
              title="imase — NIGHT DANCER 音乐控制"
              className={`flex h-7 w-7 items-center justify-center gap-1.5 rounded-full border text-[11px] font-bold transition sm:h-8 sm:w-auto sm:px-3 ${
                soundState.isPlaying
                  ? 'border-[var(--sig-crimson)] bg-[var(--sig-crimson)]/15 text-[var(--ink)]'
                  : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
              }`}
            >
              {soundState.isPlaying ? (
                <span className="flex h-3 items-end gap-[2px]">
                  {bars.map((b, i) => (
                    <span
                      key={i}
                      className="w-[2.5px] rounded-full bg-[var(--sig-crimson)]"
                      style={{ height: `${Math.round(b * 12)}px` }}
                    />
                  ))}
                </span>
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden font-mono-code text-[10px] tracking-wider sm:inline">
                NIGHT DANCER
              </span>
            </button>

            {soundMenuOpen && (
              <div className="absolute top-10 right-0 w-72 rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-3.5 text-[var(--ink)] shadow-2xl backdrop-blur-xl">
                {/* Track Header */}
                <div className="flex items-center gap-3">
                  <img
                    src={soundState.coverSrc}
                    alt="NIGHT DANCER"
                    className="h-11 w-11 rounded-lg border border-white/20 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-extrabold">{soundState.title}</div>
                    <div className="truncate font-mono-code text-[10px] text-[var(--muted)]">
                      {soundState.subtitle}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundEngine.togglePlay()}
                    aria-label={soundState.isPlaying ? '暂停' : '播放'}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--sig-crimson)] text-white"
                  >
                    {soundState.isPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Volume Slider */}
                <div className="mt-3 flex items-center gap-2 border-y border-[var(--line)] py-2.5">
                  <Volume2 className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={soundState.volume}
                    onChange={(e) => soundEngine.setVolume(parseFloat(e.target.value))}
                    aria-label="音量"
                    className="h-1 flex-1 accent-[var(--sig-crimson)]"
                  />
                  <span className="font-mono-code text-[10px] text-[var(--muted)]">
                    {Math.round(soundState.volume * 100)}%
                  </span>
                </div>

                {/* Source Switcher: Preview vs Local MP3 */}
                <div className="mt-2.5 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.setMode('preview');
                      setSoundMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      soundState.mode === 'preview'
                        ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                        : 'bg-[var(--pill-bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>原曲音频 (含节拍律动)</span>
                    <span className="font-mono-code text-[10px]">M4A</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => audioFileRef.current?.click()}
                    className="flex w-full items-center justify-between rounded-lg bg-[var(--pill-bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--muted)] transition hover:text-[var(--ink)]"
                  >
                    <span className="flex items-center gap-1.5">
                      <Upload className="h-3.5 w-3.5" />
                      导入本地完整 MP3 / FLAC
                    </span>
                    <span className="font-mono-code text-[10px]">LOCAL</span>
                  </button>
                  <input
                    ref={audioFileRef}
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        soundEngine.loadLocalAudio(f);
                        setSoundMenuOpen(false);
                      }
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Ink / Washi Paper Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleSurface();
            }}
            title={surface === 'ink' ? '切换和纸浅色画廊' : '切换黑曜石深色展厅'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line)] text-xs font-serif-sc font-bold text-[var(--ink)] transition hover:border-[var(--line-strong)] sm:h-8 sm:w-8"
          >
            {surface === 'ink' ? '墨' : '紙'}
          </button>

          {/* Discreet Expand Artwork (+) Trigger */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenDrawer();
            }}
            title="扩展我的画廊图库"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line)] transition hover:border-[var(--line-strong)] hover:bg-[var(--pill-bg)] sm:h-8 sm:w-8"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 1px Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%', backgroundColor: activeAccentHex }}
        className="h-[1.5px] w-full"
      />
    </header>
  );
}
