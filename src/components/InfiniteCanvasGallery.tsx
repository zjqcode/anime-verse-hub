import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, ZoomIn, ZoomOut, Compass } from 'lucide-react';
import { ArtworkItem } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface InfiniteCanvasGalleryProps {
  items: ArtworkItem[];
  onOpenViewer: (id: string) => void;
}

interface TilePlacement {
  item: ArtworkItem;
  baseX: number;
  baseY: number;
  w: number;
  h: number;
  depth: number;
  rot: number;
}

// Positive modulo so wrapping works seamlessly in negative & positive coordinates
function wrapMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function InfiniteCanvasGallery({ items, onOpenViewer }: InfiniteCanvasGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  // Arrange items across a spacious virtual 2D tile (cols x rows)
  const cols = 6;
  const cellW = 360;
  const cellH = 380;
  const tileW = cols * cellW;
  const rows = Math.max(3, Math.ceil(items.length / cols));
  const tileH = rows * cellH;

  const placements: TilePlacement[] = useMemo(() => {
    return items.map((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      // Staggered organic editorial offsets (not rigid grid!)
      const jitterX = ((idx * 97) % 90) - 45;
      const jitterY = ((idx * 61) % 100) - 50 + (col % 2 === 1 ? 65 : -25);
      const w = item.aspect === 'wide' ? 305 : 215;
      const h = item.aspect === 'wide' ? 195 : 295;
      const depth = 0.88 + ((idx * 17) % 26) / 100; // 0.88..1.13
      const rot = (((idx * 23) % 7) - 3) * 0.65;
      return {
        item,
        baseX: col * cellW + jitterX,
        baseY: row * cellH + jitterY,
        w,
        h,
        depth,
        rot,
      };
    });
  }, [items]);

  const cam = useRef({
    x: 180,
    y: 120,
    vx: 0,
    vy: 0,
    targetX: null as number | null,
    targetY: null as number | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    travel: 0,
    zoom: 1,
    lastCoordTick: 0,
  });

  useEffect(() => {
    cam.current.zoom = zoom;
  }, [zoom]);

  useEffect(() => {
    let raf = 0;

    const tick = (now: number) => {
      const c = cam.current;
      const box = containerRef.current;
      const vw = box?.clientWidth || window.innerWidth;
      const vh = box?.clientHeight || window.innerHeight;

      if (c.targetX !== null && c.targetY !== null) {
        c.x += (c.targetX - c.x) * 0.1;
        c.y += (c.targetY - c.y) * 0.1;
        if (Math.abs(c.targetX - c.x) < 0.8 && Math.abs(c.targetY - c.y) < 0.8) {
          c.targetX = null;
          c.targetY = null;
        }
      } else if (!c.dragging) {
        c.x += c.vx;
        c.y += c.vy;
        c.vx *= 0.92;
        c.vy *= 0.92;
      }

      const tiltX = Math.max(-7, Math.min(7, c.vx * 0.25));
      const tiltY = Math.max(-7, Math.min(7, -c.vy * 0.25));

      for (let i = 0; i < placements.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const p = placements[i];

        // Wrap coordinates modulo tileW/tileH centered on viewport
        const relX = wrapMod(p.baseX - c.x * p.depth + tileW * 0.5, tileW) - tileW * 0.5;
        const relY = wrapMod(p.baseY - c.y * p.depth + tileH * 0.5, tileH) - tileH * 0.5;

        const screenX = vw / 2 + relX * c.zoom - p.w / 2;
        const screenY = vh / 2 + relY * c.zoom - p.h / 2;

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) scale(${c.zoom}) rotate(${(
          p.rot + tiltX * 0.35
        ).toFixed(2)}deg) skewX(${(tiltX * 0.25).toFixed(2)}deg) skewY(${(tiltY * 0.18).toFixed(2)}deg)`;
      }

      if (now - c.lastCoordTick > 110) {
        c.lastCoordTick = now;
        setCoords({ x: Math.round(c.x), y: Math.round(c.y) });
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [placements, tileW, tileH]);

  const warpToRandom = () => {
    soundEngine.playDomainSlash();
    const pick = placements[Math.floor(Math.random() * placements.length)];
    if (!pick) return;
    cam.current.vx = 0;
    cam.current.vy = 0;
    cam.current.targetX = pick.baseX / pick.depth;
    cam.current.targetY = pick.baseY / pick.depth;
    setHoveredId(pick.item.id);
    setTimeout(() => setHoveredId(null), 1600);
  };

  const hoveredItem = items.find((i) => i.id === hoveredId) || null;

  return (
    <section
      ref={containerRef}
      onPointerDown={(e) => {
        cam.current.dragging = true;
        cam.current.targetX = null;
        cam.current.targetY = null;
        cam.current.lastX = e.clientX;
        cam.current.lastY = e.clientY;
        cam.current.travel = 0;
        cam.current.vx = 0;
        cam.current.vy = 0;
      }}
      onPointerMove={(e) => {
        if (!cam.current.dragging) return;
        const dx = e.clientX - cam.current.lastX;
        const dy = e.clientY - cam.current.lastY;
        cam.current.lastX = e.clientX;
        cam.current.lastY = e.clientY;
        cam.current.travel += Math.hypot(dx, dy);
        const inv = 1 / cam.current.zoom;
        cam.current.x -= dx * inv;
        cam.current.y -= dy * inv;
        cam.current.vx = -dx * inv * 0.72;
        cam.current.vy = -dy * inv * 0.72;
      }}
      onPointerUp={() => {
        cam.current.dragging = false;
      }}
      onPointerLeave={() => {
        cam.current.dragging = false;
      }}
      className="relative h-[100svh] w-full cursor-grab overflow-hidden pt-14 select-none active:cursor-grabbing"
      data-cursor="drag"
    >
      {/* Ambient Aura reacting to hovered artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: hoveredItem
            ? `radial-gradient(circle at 50% 50%, ${hoveredItem.accentHex}36 0%, transparent 65%)`
            : 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.04) 0%, transparent 65%)',
        }}
      />

      {/* Subtle architectural coordinate gridlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--ink) 1px, transparent 1px), linear-gradient(to bottom, var(--ink) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* Floating Seamless Infinite Cards */}
      <div className="relative h-full w-full">
        {placements.map((p, idx) => {
          const isHovered = hoveredId === p.item.id;
          const dimmed = hoveredId !== null && !isHovered;
          return (
            <div
              key={p.item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onMouseEnter={() => {
                setHoveredId(p.item.id);
                soundEngine.playHover();
              }}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => {
                if (cam.current.travel > 8) return;
                soundEngine.playLightboxOpen();
                onOpenViewer(p.item.id);
              }}
              style={{
                width: p.w,
                height: p.h,
                zIndex: isHovered ? 50 : Math.round(p.depth * 20),
                opacity: dimmed ? 0.36 : 1,
                transition: 'opacity 0.28s ease',
              }}
              className="group absolute top-0 left-0 cursor-pointer will-change-transform"
              data-cursor="view"
            >
              <div
                className={`relative h-full w-full overflow-hidden rounded-lg border transition-all duration-300 ${
                  isHovered
                    ? 'scale-105 border-white/60 shadow-[0_26px_65px_rgba(0,0,0,0.65)]'
                    : 'border-white/15 shadow-[0_14px_32px_rgba(0,0,0,0.45)]'
                }`}
              >
                <img
                  src={p.item.src}
                  alt={p.item.title}
                  draggable={false}
                  className="h-full w-full object-cover object-top"
                />
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent transition-opacity duration-300 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <div
                  className={`pointer-events-none absolute right-3 bottom-3 left-3 transition-all duration-300 ${
                    isHovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                  }`}
                >
                  <div className="font-mono-code text-[10px] text-white/70">{p.item.seriesJp}</div>
                  <div className="truncate text-xs font-bold text-white">{p.item.title}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Top-Left Mode Caption (Sakuga Time-Sheet Style) */}
      <div className="pointer-events-none absolute top-18 left-5 z-40 sm:left-8">
        <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
          <span className="-skew-x-12 bg-[var(--sig-cyan)] px-1.5 py-0.5 font-black text-black">
            TIME SHEET
          </span>
          <span>02 // INFINITE 2D ARCHIVE TABLE</span>
        </div>
        <div className="mt-0.5 text-xs font-medium text-[var(--muted)]">
          向任意方向拖拽画布漫游 · 点击画作进入鉴赏
        </div>
      </div>

      {/* Bottom Corner HUD: Coordinates + Zoom + Warp to Random */}
      <div className="fixed-within-section pointer-events-auto absolute right-5 bottom-5 left-5 z-40 flex flex-wrap items-center justify-between gap-3 sm:right-8 sm:left-8">
        <div className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-glass)] px-3.5 py-1.5 font-mono-code text-[11px] text-[var(--muted)] backdrop-blur-md">
          <Compass className="h-3.5 w-3.5" />
          <span>X:{coords.x}</span>
          <span>Y:{coords.y}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-[var(--line)] bg-[var(--surface-glass)] p-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2)))}
              aria-label="缩小画布"
              className="rounded-full p-1.5 text-[var(--muted)] transition hover:text-[var(--ink)]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 font-mono-code text-[11px]">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.35, +(z + 0.15).toFixed(2)))}
              aria-label="放大画布"
              className="rounded-full p-1.5 text-[var(--muted)] transition hover:text-[var(--ink)]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={warpToRandom}
            className="flex items-center gap-1.5 rounded-full bg-[var(--pill-active-bg)] px-4 py-2 text-xs font-bold text-[var(--pill-active-ink)] shadow-lg transition hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>随机跃迁</span>
          </button>
        </div>
      </div>
    </section>
  );
}
