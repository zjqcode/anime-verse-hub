import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ANIME_SERIES } from '../data/artworks';
import { ArtworkItem, MoodFilter } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface MangaAccordionGalleryProps {
  items: ArtworkItem[];
  mood: MoodFilter;
  onOpenViewer: (id: string) => void;
}

interface StripEntry {
  key: string;
  seriesId: string;
  num: string;
  titleCn: string;
  titleJp: string;
  titleEn: string;
  subInfo: string;
  quote: string;
  collapsedImg: string;
  expandedImg: string;
  accentHex: string;
  sfx: string;
  viewerId: string;
}

const SFX_MAP: Record<string, string> = {
  onepiece: 'ドーン!!',
  jjk: '領域展開!!',
  frieren: 'ゾルトラーク!',
  bocchi: 'ぎゅいーん!!',
  naruto: '螺旋丸!!',
  demonslayer: '全集中!!',
  chainsaw: 'ズバァッ!!',
  aot: '駆逐!!',
  eva: 'AT-FIELD!!',
  haikyuu: 'ドシャット!!',
  spyxfamily: 'わくわく!!',
  gintama: '銀魂!!',
};

export function MangaAccordionGallery({
  items,
  mood,
  onOpenViewer,
}: MangaAccordionGalleryProps) {
  const strips: StripEntry[] = useMemo(() => {
    if (mood === 'all') {
      return ANIME_SERIES.map((s) => ({
        key: s.id,
        seriesId: s.id,
        num: s.num,
        titleCn: s.titleCn,
        titleJp: s.titleJp,
        titleEn: s.titleEn,
        subInfo: `${s.studio} (${s.year})`,
        quote: s.quote,
        collapsedImg: s.poster,
        expandedImg: s.banner,
        accentHex: s.accentHex,
        sfx: SFX_MAP[s.id] || '閃!!',
        viewerId: `art-poster-${s.id}`,
      }));
    }

    // When a mood filter is active, build up to 12 rich strips from matching artworks so strips never look sparse
    const matchingSeries = ANIME_SERIES.filter((s) => s.mood === mood);
    const matchingArtworks = items.slice(0, 12);
    const out: StripEntry[] = matchingArtworks.map((art, i) => {
      const seriesMeta = ANIME_SERIES.find((s) => s.id === art.seriesId) || matchingSeries[0];
      return {
        key: art.id,
        seriesId: art.seriesId,
        num: String(i + 1).padStart(2, '0'),
        titleCn: art.title,
        titleJp: art.seriesJp,
        titleEn: art.seriesEn,
        subInfo: seriesMeta ? `${seriesMeta.studio} (${seriesMeta.year})` : art.seriesCn,
        quote: art.quote,
        collapsedImg: art.src,
        expandedImg: art.src,
        accentHex: art.accentHex,
        sfx: SFX_MAP[art.seriesId] || '閃!!',
        viewerId: art.id,
      };
    });

    return out.length > 0
      ? out
      : ANIME_SERIES.map((s) => ({
          key: s.id,
          seriesId: s.id,
          num: s.num,
          titleCn: s.titleCn,
          titleJp: s.titleJp,
          titleEn: s.titleEn,
          subInfo: `${s.studio} (${s.year})`,
          quote: s.quote,
          collapsedImg: s.poster,
          expandedImg: s.banner,
          accentHex: s.accentHex,
          sfx: SFX_MAP[s.id] || '閃!!',
          viewerId: `art-poster-${s.id}`,
        }));
  }, [items, mood]);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    setActiveIdx(0);
  }, [strips.length, mood]);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const activeStrip = strips[activeIdx] || strips[0];

  return (
    <section className="relative flex min-h-[100svh] w-full flex-col overflow-hidden pt-14 select-none md:h-[100svh]">
      {/* Ambient Color Glow behind diagonal panels */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${activeStrip.accentHex}38 0%, transparent 70%)`,
        }}
      />

      {/* Top Subtle Editorial Header */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3 sm:px-8">
        <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
          <span className="-skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[9px] font-black text-white">
            斬撃
          </span>
          <span>03 // KINETIC SHONEN STORYBOARD · 悬停或点击斩开分镜</span>
        </div>
        <div className="font-mono-code text-xs font-bold">
          {String(activeIdx + 1).padStart(2, '0')} / {String(strips.length).padStart(2, '0')}
        </div>
      </div>

      {/* Diagonal Razor-Sharp Expandable Manga Strips (Full 12 Strips!) */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full flex-1 flex-col gap-1.5 px-3 pb-4 md:flex-row md:px-6 md:pb-6">
        {strips.map((strip, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={strip.key}
              onMouseEnter={() => {
                if (activeIdx !== idx) {
                  setActiveIdx(idx);
                  soundEngine.playHover();
                }
              }}
              onClick={() => {
                if (!isActive) {
                  setActiveIdx(idx);
                  soundEngine.playClick();
                } else {
                  soundEngine.playLightboxOpen();
                  onOpenViewer(strip.viewerId);
                }
              }}
              className={`group relative cursor-pointer overflow-hidden rounded-lg border border-white/15 bg-black transition-[flex,min-height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive ? 'min-h-[240px] md:min-h-0' : 'min-h-[42px] md:min-h-0'
              }`}
              data-cursor="view"
              style={{
                flex: isActive ? 6.2 : 1,
                clipPath: isDesktop ? 'polygon(3% 0, 100% 0, 97% 100%, 0 100%)' : undefined,
              }}
            >
              <img
                src={isActive ? strip.expandedImg : strip.collapsedImg}
                alt={strip.titleCn}
                className={`h-full w-full object-cover object-top transition-all duration-700 ${
                  isActive ? 'scale-105 brightness-95 saturate-110' : 'scale-100 brightness-50 grayscale-[45%]'
                }`}
              />

              {/* Subtle Radial Speedlines on Active Panel (no white flash) */}
              {isActive && (
                <div className="speedlines-subtle pointer-events-none absolute inset-0 opacity-60" />
              )}

              {/* Gradient Vignette */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40" />

              {/* Collapsed Vertical Index Strip */}
              {!isActive && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-4 md:flex-col md:py-5">
                  <span className="font-mono-code text-xs font-bold text-white/75">{strip.num}</span>
                  <span className="vertical-jp hidden font-jp text-xs font-black tracking-widest text-white/85 md:block lg:text-sm">
                    {strip.titleJp}
                  </span>
                  <span className="truncate px-3 text-xs font-bold text-white md:hidden">{strip.titleCn}</span>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: strip.accentHex }}
                  />
                </div>
              )}

              {/* Expanded Showcase Content */}
              {isActive && (
                <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-8">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded-full px-3 py-1 font-mono-code text-[11px] font-bold text-white"
                        style={{ backgroundColor: strip.accentHex }}
                      >
                        {strip.num} · {strip.subInfo}
                      </span>
                      <span className="-skew-x-12 border border-white/25 bg-black/75 px-2.5 py-0.5 font-jp text-xs font-black text-[var(--sig-volt)]">
                        {strip.sfx}
                      </span>
                    </div>
                    <div className="vertical-jp hidden font-jp text-2xl font-black tracking-[0.25em] text-white/80 drop-shadow-lg sm:block">
                      {strip.titleJp}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="max-w-xl">
                      <div className="font-mono-code text-xs tracking-[0.25em] text-white/70">
                        {strip.titleEn}
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-5xl">
                        {strip.titleCn}
                      </h2>
                      <p className="mt-2 font-serif-sc text-xs text-white/80 sm:text-sm">
                        「{strip.quote}」
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playLightboxOpen();
                          onOpenViewer(strip.viewerId);
                        }}
                        className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-black shadow-xl transition hover:scale-105"
                      >
                        <span>进入鉴赏</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
