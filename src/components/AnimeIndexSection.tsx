import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ANIME_SERIES, AnimeSeries } from '../data/artworks';
import { soundEngine } from '../utils/soundEngine';

interface AnimeIndexSectionProps {
  onOpenViewer: (id: string) => void;
}

export function AnimeIndexSection({ onOpenViewer }: AnimeIndexSectionProps) {
  const [hovered, setHovered] = useState<AnimeSeries | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const springX = useSpring(mouseX, { stiffness: 300, damping: 28 });
  const springY = useSpring(mouseY, { stiffness: 300, damping: 28 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const x = Math.min(window.innerWidth - 240, e.clientX + 24);
    const y = Math.min(window.innerHeight - 310, Math.max(72, e.clientY - 120));
    mouseX.set(x);
    mouseY.set(y);
  };

  return (
    <section
      id="anime-index"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHovered(null)}
      className="relative border-t border-[var(--line)] py-16 sm:py-24"
    >
      {/* Ambient Section Glow reacting to hovered anime */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: hovered
            ? `radial-gradient(circle at 75% 50%, ${hovered.accentHex}22 0%, transparent 60%)`
            : 'none',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span className="-skew-x-12 bg-[var(--sig-cyan)] px-1.5 py-0.5 font-jp text-[9px] font-black text-black">
                第肆幕
              </span>
              <span>06 // ARCHIVE INDEX · 12 ICONIC SERIES</span>
            </div>
            <h2 className="chromatic-title mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              跨次元作品索引
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)] sm:text-sm">
            悬停触发动态视觉预览 · 点击任意行进入该作画廊鉴赏
          </p>
        </div>

        {/* Clean Editorial Hairline Table */}
        <div className="border-t border-[var(--line)]">
          {ANIME_SERIES.map((series) => {
            const isHovered = hovered?.id === series.id;
            return (
              <div
                key={series.id}
                data-cursor="view"
                onMouseEnter={() => {
                  setHovered(series);
                  soundEngine.playHover();
                }}
                onClick={() => {
                  soundEngine.playLightboxOpen();
                  onOpenViewer(`art-poster-${series.id}`);
                }}
                className="group relative flex cursor-pointer flex-wrap items-center justify-between gap-4 overflow-hidden border-b border-[var(--line)] py-5 transition-colors hover:bg-[var(--pill-bg)] sm:px-4"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-0 w-1 transition-transform duration-300 scale-y-0 group-hover:scale-y-100"
                  style={{ backgroundColor: series.accentHex }}
                />
                <div className="flex min-w-0 flex-1 items-baseline gap-3 sm:gap-8">
                  <span className="shrink-0 font-mono-code text-xs text-[var(--muted)] transition-colors group-hover:text-[var(--ink)]">
                    {series.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                      <span
                        className="font-display text-lg font-extrabold tracking-tight transition-transform duration-300 group-hover:translate-x-2 sm:text-4xl"
                        style={isHovered ? { color: series.accentHex } : undefined}
                      >
                        {series.titleEn}
                      </span>
                      <span className="text-sm font-bold text-[var(--ink)] sm:text-xl">
                        {series.titleCn}
                      </span>
                      <span className="hidden font-jp text-xs text-[var(--muted)] md:inline">
                        {series.titleJp}
                      </span>
                    </div>
                    <div className="mt-1 hidden font-serif-sc text-xs text-[var(--muted)] group-hover:text-[var(--ink)] sm:block">
                      「{series.quote}」
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="hidden rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono-code text-[10px] text-[var(--muted)] sm:inline-block">
                    4 幅馆藏
                  </span>
                  <div className="hidden text-right font-mono-code text-[11px] text-[var(--muted)] md:block">
                    <div>{series.studio}</div>
                    <div>{series.year}</div>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] transition-all group-hover:border-[var(--ink)] group-hover:bg-[var(--pill-active-bg)] group-hover:text-[var(--pill-active-ink)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cursor-Following Floating Preview Card (Desktop) */}
      {hovered && (
        <motion.div
          aria-hidden="true"
          style={{ x: springX, y: springY }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          className="pointer-events-none fixed top-0 left-0 z-40 hidden h-72 w-52 overflow-hidden rounded-xl border border-white/30 bg-black shadow-[0_28px_70px_rgba(0,0,0,0.7)] lg:block"
        >
          <img
            src={hovered.poster}
            alt={hovered.titleCn}
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3">
            <div className="font-mono-code text-[10px] text-white/70">{hovered.titleEn}</div>
            <div className="text-xs font-bold text-white">{hovered.titleCn}</div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
