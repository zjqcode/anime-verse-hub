import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BurstStamp {
  id: number;
  x: number;
  y: number;
  sfx: string;
  color: string;
  rot: number;
}

const CLICK_SFX = ['ドーン!', '斬!', '閃!', '燃え!', 'バン!!', '♪'];
const CLICK_COLORS = ['#FF2A4B', '#00F0FF', '#E8FF2A', '#A855F7'];

export function AnimeFxCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [bursts, setBursts] = useState<BurstStamp[]>([]);

  // Floating 60fps anime particles (sakura, crimson embers, cyan flecks) reacting to --beat
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const count = w < 640 ? 18 : 34;
    const motes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.55,
      vy: i % 3 === 0 ? -(0.35 + Math.random() * 0.65) : 0.35 + Math.random() * 0.55,
      size: 2.5 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      kind: i % 3, // 0: crimson ember, 1: cyan diamond, 2: sakura petal
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const beatRaw = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--beat') || '0'
      );
      const boost = 1 + (Number.isFinite(beatRaw) ? beatRaw * 1.4 : 0);

      for (const m of motes) {
        m.x += m.vx * boost;
        m.y += m.vy * boost;
        m.rot += m.vRot * boost;

        if (m.y < -20) {
          m.y = h + 15;
          m.x = Math.random() * w;
        } else if (m.y > h + 20) {
          m.y = -15;
          m.x = Math.random() * w;
        }
        if (m.x < -20) m.x = w + 15;
        if (m.x > w + 20) m.x = -15;

        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rot);
        ctx.globalAlpha = 0.35 + (boost - 1) * 0.22;

        if (m.kind === 0) {
          ctx.fillStyle = '#FF2A4B';
          ctx.beginPath();
          ctx.arc(0, 0, m.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (m.kind === 1) {
          ctx.fillStyle = '#00F0FF';
          ctx.fillRect(-m.size * 0.45, -m.size * 0.45, m.size * 0.9, m.size * 0.9);
        } else {
          ctx.fillStyle = '#FDA4AF';
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size * 0.9, m.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Global click-anywhere manga impact sparks & Japanese SFX bursts
  useEffect(() => {
    let seq = 0;
    const onPointerDown = (e: PointerEvent) => {
      const id = Date.now() + ++seq;
      const sfx = CLICK_SFX[seq % CLICK_SFX.length];
      const color = CLICK_COLORS[seq % CLICK_COLORS.length];
      const rot = (Math.random() - 0.5) * 24;
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, sfx, color, rot }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 620);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45]"
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.45, opacity: 1, y: 0, rotate: b.rot }}
              animate={{ scale: 1.25, opacity: 0, y: -28, rotate: b.rot + 6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{ left: b.x, top: b.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 select-none"
            >
              {/* Radial comic star */}
              <svg
                width="38"
                height="38"
                viewBox="0 0 40 40"
                className="mx-auto -mb-2 opacity-80"
              >
                <path
                  d="M20 2L23 15L36 10L25 20L36 30L23 25L20 38L17 25L4 30L15 20L4 10L17 15Z"
                  fill={b.color}
                />
              </svg>
              <div
                className="font-jp text-xs font-black italic tracking-wider whitespace-nowrap"
                style={{ color: b.color, textShadow: '1px 1px 0 #000, -1px -1px 0 #000' }}
              >
                {b.sfx}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
