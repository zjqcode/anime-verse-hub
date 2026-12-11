import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ArtworkItem, MoodFilter } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface OrbitalRingGalleryProps {
  items: ArtworkItem[];
  mood: MoodFilter;
  onChangeMood: (m: MoodFilter) => void;
  onActiveAccentChange?: (hex: string) => void;
  onOpenViewer: (id: string) => void;
}

const COMPACT_MOODS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: '全次元' },
  { id: 'shonen', label: '热血' },
  { id: 'dark', label: '暗黑' },
  { id: 'fantasy', label: '奇幻' },
  { id: 'music', label: '摇滚' },
];

export function OrbitalRingGallery({
  items,
  mood,
  onChangeMood,
  onActiveAccentChange,
  onOpenViewer,
}: OrbitalRingGalleryProps) {
  const ringItems = items.slice(0, 14);
  const count = Math.max(1, ringItems.length);

  const [activeIdx, setActiveIdx] = useState(0);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const phys = useRef({
    angle: 0,
    velocity: 0,
    dragging: false,
    lastX: 0,
    travel: 0,
    lastIdx: 0,
    radiusX: 520,
    dirty: true,
  });

  // Compute deterministic transform string for any angle & index (used both on Frame 0 and every rAF)
  const computeCardStyle = (i: number, angle: number, velocity: number, radiusX: number) => {
    const step = (2 * Math.PI) / count;
    const a = i * step + angle;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);

    // Smooth depth normalized: 1 = front center, 0 = far back
    const depthNorm = (cosA + 1) / 2;
    const x = sinA * radiusX;
    // Slight arc vertically for dramatic perspective feel
    const y = (1 - cosA) * 14;
    const rotY = Math.max(-58, Math.min(58, (sinA * 52)));
    const scale = 0.56 + Math.pow(depthNorm, 1.35) * 0.48;
    // Smoothly fade out cards on the back arc so they never clip behind the center piece
    const opacity = cosA < -0.2 ? 0 : Math.max(0, Math.pow((cosA + 0.2) / 1.2, 1.45));
    const skew = Math.max(-9, Math.min(9, velocity * 160));

    return {
      transform: `perspective(1200px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateY(${rotY.toFixed(
        2
      )}deg) skewY(${(skew * depthNorm).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
      opacity: Number(opacity.toFixed(3)),
      zIndex: Math.round(depthNorm * 500),
      pointerEvents: (opacity > 0.12 ? 'auto' : 'none') as 'auto' | 'none',
    };
  };

  useEffect(() => {
    phys.current.angle = 0;
    phys.current.velocity = 0;
    phys.current.lastIdx = 0;
    phys.current.dirty = true;
    setActiveIdx(0);
  }, [count]);

  useEffect(() => {
    const updateRadius = () => {
      const w = window.innerWidth;
      phys.current.radiusX = w < 640 ? 210 : w < 1024 ? 380 : 530;
      phys.current.dirty = true;
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);

    let raf = 0;
    const step = (2 * Math.PI) / count;

    const tick = () => {
      const p = phys.current;

      if (!p.dragging) {
        if (Math.abs(p.velocity) > 0.0002) {
          p.angle += p.velocity;
          p.velocity *= 0.92;
          p.dirty = true;
        } else {
          p.velocity = 0;
        }

        if (Math.abs(p.velocity) < 0.008) {
          const target = Math.round(p.angle / step) * step;
          if (Math.abs(target - p.angle) > 0.0005) {
            p.angle += (target - p.angle) * 0.085;
            p.dirty = true;
          } else {
            p.angle = target;
          }
        }
      }

      if (p.dirty) {
        const rawIdx = Math.round(-p.angle / step);
        const frontIdx = ((rawIdx % count) + count) % count;
        if (frontIdx !== p.lastIdx) {
          p.lastIdx = frontIdx;
          setActiveIdx(frontIdx);
        }

        for (let i = 0; i < count; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;
          const s = computeCardStyle(i, p.angle, p.velocity, p.radiusX);
          el.style.transform = s.transform;
          el.style.opacity = String(s.opacity);
          el.style.zIndex = String(s.zIndex);
          el.style.pointerEvents = s.pointerEvents;
        }
        p.dirty = false;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateRadius);
    };
  }, [count]);

  const snapStep = (dir: number) => {
    soundEngine.playClick();
    const step = (2 * Math.PI) / count;
    phys.current.velocity += dir * step * 0.16;
    phys.current.dirty = true;
  };

  const jumpToIndex = (idx: number) => {
    const step = (2 * Math.PI) / count;
    const target = -idx * step;
    const current = phys.current.angle;
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    phys.current.velocity = diff * 0.16;
    phys.current.dirty = true;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') snapStep(1);
      else if (e.key === 'ArrowRight') snapStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count]);

  const activeItem = ringItems[activeIdx] || ringItems[0];

  useEffect(() => {
    if (activeItem?.accentHex) {
      onActiveAccentChange?.(activeItem.accentHex);
    }
  }, [activeItem?.accentHex, onActiveAccentChange]);

  if (!activeItem) return null;

  return (
    <section className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden pt-14 select-none">
      {/* Living Ambient Color Aura reacting to centered anime + live NIGHT DANCER beat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${activeItem.accentHex}38 0%, transparent calc(58% + var(--beat, 0) * 14%))`,
        }}
      />

      {/* Fine Halftone Manga Screen & Signature Diagonal Slash Behind Stage */}
      <div className="halftone-stage pointer-events-none absolute inset-0 opacity-[0.045]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-40 w-[140vw] -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] opacity-20"
        style={{
          background: `linear-gradient(90deg, transparent 10%, ${activeItem.accentHex}44 45%, var(--sig-cyan) 75%, transparent 95%)`,
          filter: 'blur(38px)',
        }}
      />

      {/* Giant Ghosted Japanese Editorial Background Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="font-jp text-[18vw] leading-none font-black tracking-tighter whitespace-nowrap opacity-[0.075] transition-all duration-500"
          style={{
            color: 'var(--ink)',
            textShadow: `-6px 0 0 ${activeItem.accentHex}55, 6px 0 0 rgba(0,240,255,0.35)`,
          }}
        >
          {activeItem.seriesJp}
        </div>
      </div>

      {/* Top Subtle Hint + Sakuga Chapter Badge + Mobile/Tablet Mood Filter */}
      <div className="relative z-20 mx-auto mt-3 flex flex-col items-center gap-2 px-4 sm:mt-4">
        <div className="flex items-center gap-2.5 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
          <span className="-skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[9px] font-black text-white">
            第壱幕
          </span>
          <span>CUT 01 // 3D ORBITAL EXHIBITION</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">DRAG TO SPIN</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1 xl:hidden">
          {COMPACT_MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundEngine.playHover();
                onChangeMood(m.id);
              }}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                mood === m.id
                  ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                  : 'border border-[var(--line)] text-[var(--muted)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Orbital Stage (Clean Depth-Sorted Projection) */}
      <div
        onPointerDown={(e) => {
          phys.current.dragging = true;
          phys.current.lastX = e.clientX;
          phys.current.travel = 0;
          phys.current.velocity = 0;
        }}
        onPointerMove={(e) => {
          if (!phys.current.dragging) return;
          const dx = e.clientX - phys.current.lastX;
          phys.current.lastX = e.clientX;
          phys.current.travel += Math.abs(dx);
          const sens = window.innerWidth < 640 ? 0.0055 : 0.0036;
          phys.current.angle += dx * sens;
          phys.current.velocity = dx * sens * 0.72;
          phys.current.dirty = true;
        }}
        onPointerUp={() => {
          phys.current.dragging = false;
        }}
        onPointerLeave={() => {
          phys.current.dragging = false;
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            phys.current.velocity -= delta * 0.00018;
            phys.current.dirty = true;
          }
        }}
        className="relative z-20 flex flex-1 cursor-grab items-center justify-center overflow-hidden active:cursor-grabbing"
        data-cursor="drag"
      >
        <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[430px]">
          {ringItems.map((item, idx) => {
            const isFront = idx === activeIdx;
            const initialStyle = computeCardStyle(idx, 0, 0, phys.current.radiusX);
            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (phys.current.travel > 8) return;
                  if (isFront) {
                    soundEngine.playLightboxOpen();
                    onOpenViewer(item.id);
                  } else {
                    soundEngine.playClick();
                    jumpToIndex(idx);
                  }
                }}
                className="group absolute cursor-pointer will-change-transform"
                data-cursor="view"
                style={{
                  width: item.aspect === 'wide' ? 'clamp(220px, 28vw, 350px)' : 'clamp(175px, 21vw, 255px)',
                  height: item.aspect === 'wide' ? 'clamp(155px, 20vw, 240px)' : 'clamp(245px, 31vw, 365px)',
                  transform: initialStyle.transform,
                  opacity: initialStyle.opacity,
                  zIndex: initialStyle.zIndex,
                  pointerEvents: initialStyle.pointerEvents,
                }}
              >
                <div
                  className={`relative h-full w-full overflow-hidden rounded-xl border bg-[var(--surface)] transition-colors duration-300 ${
                    isFront ? 'border-white/55 shadow-[0_28px_70px_rgba(0,0,0,0.7)]' : 'border-white/15'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.title}
                    decoding="sync"
                    draggable={false}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
                  <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-end justify-between">
                    <div>
                      <div className="font-mono-code text-[10px] text-white/70">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="line-clamp-1 text-xs font-bold text-white sm:text-sm">
                        {item.seriesCn}
                      </div>
                    </div>
                    {isFront && (
                      <span className="rounded-full bg-[var(--sig-crimson)] px-2 py-0.5 font-mono-code text-[10px] font-black text-white shadow-lg">
                        VIEW
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Minimal Editorial Caption & Scrubber */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col gap-3 border-t border-[var(--line)] bg-[var(--surface-glass)] px-4 py-3.5 backdrop-blur-md sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5 font-mono-code text-xs text-[var(--muted)]">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: activeItem.accentHex }}
            />
            <span>
              {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <span>·</span>
            <span className="font-jp">{activeItem.seriesJp}</span>
          </div>
          <h1 className="chromatic-title mt-1 truncate font-display text-xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {activeItem.title}
          </h1>
          <p className="mt-0.5 truncate font-serif-sc text-xs text-[var(--muted)] sm:text-sm">
            「{activeItem.quote}」
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="hidden items-center gap-1.5 md:flex">
            {ringItems.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                aria-label={`跳至第 ${idx + 1} 幅`}
                onClick={() => jumpToIndex(idx)}
                className="group py-2"
              >
                <span
                  className={`block h-1 rounded-full transition-all duration-300 ${
                    idx === activeIdx
                      ? 'w-6 bg-[var(--ink)]'
                      : 'w-2 bg-[var(--line-strong)] group-hover:bg-[var(--muted)]'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => snapStep(1)}
              aria-label="上一个"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] transition hover:bg-[var(--pill-bg)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => snapStep(-1)}
              aria-label="下一个"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] transition hover:bg-[var(--pill-bg)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playLightboxOpen();
                onOpenViewer(activeItem.id);
              }}
              className="flex h-9 items-center gap-1.5 rounded-full bg-[var(--pill-active-bg)] px-4 text-xs font-bold text-[var(--pill-active-ink)] transition hover:opacity-90"
            >
              <span>沉浸鉴赏</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
