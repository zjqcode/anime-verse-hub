import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, RotateCcw, Download, Sparkles, Heart } from 'lucide-react';
import { ArtworkItem } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

type CreativeLens = 'original' | 'manga' | 'impact' | 'film' | 'sketch';

interface CinemaViewerProps {
  items: ArtworkItem[];
  activeId: string | null;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onClose: () => void;
}

const LENSES: { id: CreativeLens; label: string }[] = [
  { id: 'original', label: '原画' },
  { id: 'manga', label: '漫画原稿' },
  { id: 'impact', label: '冲击波' },
  { id: 'film', label: '胶片' },
  { id: 'sketch', label: '霓虹线稿' },
];

export function CinemaViewer({
  items,
  activeId,
  favorites,
  onToggleFavorite,
  onSelect,
  onClose,
}: CinemaViewerProps) {
  const activeIndex = items.findIndex((i) => i.id === activeId);
  const item = activeIndex >= 0 ? items[activeIndex] : null;

  const [lens, setLens] = useState<CreativeLens>('original');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ x: 0, y: 0, px: 0, py: 0 });
  const touchSwipeRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  }, [activeId]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') {
        const prev = (activeIndex - 1 + items.length) % items.length;
        onSelect(items[prev].id);
      } else if (e.key === 'ArrowRight') {
        const next = (activeIndex + 1) % items.length;
        onSelect(items[next].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, activeIndex, items, onClose, onSelect]);

  if (!item) return null;

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging && zoom > 1) {
      setPan({
        x: dragRef.current.px + (e.clientX - dragRef.current.x),
        y: dragRef.current.py + (e.clientY - dragRef.current.y),
      });
      return;
    }
    if (zoom === 1) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      setTilt({
        rx: (0.5 - ny) * 10,
        ry: (nx - 0.5) * 12,
        gx: nx * 100,
        gy: ny * 100,
      });
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((z) => {
      const next = Math.min(2.6, Math.max(1, +(z + delta).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = item.src;
    a.download = `${item.title}.jpg`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const lensClass =
    lens === 'manga'
      ? 'lens-manga'
      : lens === 'impact'
      ? 'lens-impact'
      : lens === 'film'
      ? 'lens-film'
      : lens === 'sketch'
      ? 'lens-sketch'
      : 'lens-original';

  const isFav = favorites.includes(item.id);

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28 }}
        className="fixed inset-0 z-[9000] flex items-center justify-center overflow-hidden bg-[#060608]/95 text-[#F4F2EE] backdrop-blur-2xl"
      >
        {/* Ambient artwork color aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${item.accentHex}38 0%, transparent 62%)`,
          }}
        />

        {/* Top-Right Minimal Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭画作赏析"
          className="fixed top-5 right-5 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left / Right Subtle Navigation */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onSelect(items[(activeIndex - 1 + items.length) % items.length].id);
          }}
          aria-label="上一幅"
          className="fixed left-4 top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/15 bg-black/35 p-3 text-white/80 backdrop-blur-md transition hover:border-white/40 hover:text-white sm:left-7"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onSelect(items[(activeIndex + 1) % items.length].id);
          }}
          aria-label="下一幅"
          className="fixed right-4 top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/15 bg-black/35 p-3 text-white/80 backdrop-blur-md transition hover:border-white/40 hover:text-white sm:right-7"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Interactive 3D / Zoomable Centerpiece Stage */}
        <div
          onWheel={handleWheel}
          onPointerMove={handleStageMove}
          onPointerDown={(e) => {
            if (zoom <= 1) {
              touchSwipeRef.current = { x: e.clientX, y: e.clientY };
              return;
            }
            setDragging(true);
            dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
          }}
          onPointerUp={(e) => {
            setDragging(false);
            if (zoom <= 1 && touchSwipeRef.current) {
              const dx = e.clientX - touchSwipeRef.current.x;
              const dy = e.clientY - touchSwipeRef.current.y;
              touchSwipeRef.current = null;
              if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (dx < 0) {
                  onSelect(items[(activeIndex + 1) % items.length].id);
                } else {
                  onSelect(items[(activeIndex - 1 + items.length) % items.length].id);
                }
              }
            }
          }}
          onPointerLeave={() => {
            setDragging(false);
            setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
          }}
          className={`relative z-20 flex h-full w-full items-center justify-center px-12 py-24 select-none ${
            zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
          }`}
        >
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transform:
                zoom === 1
                  ? `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                  : `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transition: dragging ? 'none' : 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative max-h-[72vh] max-w-[84vw] overflow-hidden rounded-lg shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
          >
            <img
              src={item.src}
              alt={item.title}
              draggable={false}
              className={`max-h-[72vh] max-w-[84vw] object-contain transition-[filter] duration-300 ${lensClass}`}
            />

            {/* Halftone overlay when Manga Ink lens is active */}
            {lens === 'manga' && (
              <div className="lens-manga-screen pointer-events-none absolute inset-0" />
            )}

            {/* Dynamic specular light reflection when zoom === 1 */}
            {zoom === 1 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 55%)`,
                  mixBlendMode: 'overlay',
                }}
              />
            )}
          </motion.div>
        </div>

        {/* Bottom-Left Pure Editorial Caption */}
        <div className="pointer-events-none fixed bottom-6 left-6 z-30 max-w-sm hidden md:block">
          <div className="flex items-center gap-2 font-mono-code text-[11px] text-white/60">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: item.accentHex }}
            />
            <span>{String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
            <span>·</span>
            <span className="font-jp">{item.seriesJp}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold tracking-tight text-white">{item.title}</h3>
          <p className="mt-0.5 font-serif-sc text-xs italic text-white/65">「{item.quote}」</p>
        </div>

        {/* Bottom-Center Floating Creative Lens Pill */}
        <div className="fixed bottom-5 left-1/2 z-30 flex max-w-[95vw] -translate-x-1/2 items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-white/15 bg-black/70 px-2.5 py-1.5 backdrop-blur-xl sm:gap-1.5">
          <span className="hidden items-center gap-1 pl-2 pr-1 text-[11px] text-white/50 sm:flex">
            <Sparkles className="h-3 w-3" />
            滤镜
          </span>
          {LENSES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setLens(l.id);
              }}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition sm:px-3 sm:text-xs ${
                lens === l.id
                  ? 'bg-white text-black'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}

          {zoom > 1 && (
            <>
              <div className="mx-0.5 h-4 w-px shrink-0 bg-white/15" />
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                title="重置缩放"
                className="flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] text-white/80 hover:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{Math.round(zoom * 100)}%</span>
              </button>
            </>
          )}

          <div className="mx-0.5 h-4 w-px shrink-0 bg-white/15" />
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleFavorite(item.id);
            }}
            title={isFav ? '取消喜欢' : '标记喜欢'}
            className={`shrink-0 rounded-full p-1.5 transition ${
              isFav ? 'text-rose-500 bg-rose-500/15' : 'text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            title="保存原图"
            className="shrink-0 rounded-full p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
