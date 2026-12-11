import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface IntroCurtainProps {
  show: boolean;
  onComplete: () => void;
}

const HERO_PANELS = [
  {
    id: 'onepiece',
    src: './images/anime/char-onepiece.jpg',
    seriesJp: 'ONE PIECE',
    charCn: '路飞 · 海贼王',
    accent: '#FF2A4B',
  },
  {
    id: 'jjk',
    src: './images/anime/char-jjk.jpg',
    seriesJp: 'JUJUTSU KAISEN',
    charCn: '五条悟 · 咒术回战',
    accent: '#00F0FF',
  },
  {
    id: 'frieren',
    src: './images/anime/char-frieren.jpg',
    seriesJp: 'FRIEREN',
    charCn: '芙莉莲 · 葬送的芙莉莲',
    accent: '#38BDF8',
  },
  {
    id: 'bocchi',
    src: './images/anime/char-bocchi.jpg',
    seriesJp: 'BOCCHI THE ROCK!',
    charCn: '后藤一里 · 孤独摇滚',
    accent: '#EC4899',
  },
];

export function IntroCurtain({ show, onComplete }: IntroCurtainProps) {
  const [phase, setPhase] = useState<'reveal' | 'lift'>('reveal');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Soft drifting sakura petals & warm bokeh motes (zero strobe)
  useEffect(() => {
    if (!show) return;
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

    const petals = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      rx: 4 + Math.random() * 5,
      ry: 2.2 + Math.random() * 2.8,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.45 + Math.random() * 0.65,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.014,
      color:
        i % 4 === 0
          ? 'rgba(255, 165, 195, 0.35)'
          : i % 4 === 1
          ? 'rgba(0, 240, 255, 0.22)'
          : 'rgba(255, 255, 255, 0.24)',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [show]);

  // Smooth ~3.4s choreography without resetting on parent re-renders
  useEffect(() => {
    if (!show) return;
    setPhase('reveal');

    const tLift = window.setTimeout(() => setPhase('lift'), 2600);
    const tDone = window.setTimeout(() => onCompleteRef.current(), 3400);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPhase('lift');
        window.setTimeout(() => onCompleteRef.current(), 450);
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(tLift);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKey);
    };
  }, [show]);

  if (!show) return null;

  const enterWithMusic = () => {
    soundEngine.playClick();
    void soundEngine.play();
    setPhase('lift');
    window.setTimeout(() => onCompleteRef.current(), 450);
  };

  const skipIntro = () => {
    setPhase('lift');
    window.setTimeout(() => onCompleteRef.current(), 350);
  };

  return createPortal(
    <motion.div
      initial={{ y: '0%' }}
      animate={{ y: phase === 'lift' ? '-100%' : '0%' }}
      transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[9500] flex flex-col items-center justify-center overflow-hidden bg-[#06060B] px-4 text-[#F6F4EF] select-none"
    >
      {/* Calm radial atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 30%, rgba(255,42,75,0.16) 0%, transparent 48%), radial-gradient(circle at 75% 70%, rgba(0,240,255,0.14) 0%, transparent 50%)',
        }}
      />

      {/* Soft Drifting Petals Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

      {/* Top Skip Action */}
      <button
        type="button"
        onClick={skipIntro}
        className="fixed top-5 right-5 z-40 rounded-full border border-white/25 bg-black/50 px-3.5 py-1.5 font-mono-code text-[11px] font-bold tracking-widest text-white/85 backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
      >
        SKIP 跳过
      </button>

      {/* Center Stage: 4 Smooth Staggered Anime Portrait Panels + Graceful Title Reveal */}
      <div className="relative z-20 flex w-full max-w-5xl flex-col items-center">
        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {HERO_PANELS.map((panel, i) => (
            <motion.div
              key={panel.id}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.72,
                delay: 0.1 + i * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl sm:aspect-[4/5]"
            >
              <img
                src={panel.src}
                alt={panel.charCn}
                className="h-full w-full object-cover object-top transition-transform duration-1000"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-85"
                style={{ backgroundColor: panel.accent }}
              />
              <div className="absolute right-3 bottom-3 left-3">
                <div className="font-mono-code text-[9px] tracking-[0.2em] text-white/65">
                  {panel.seriesJp}
                </div>
                <div className="mt-0.5 text-xs font-extrabold text-white sm:text-sm">
                  {panel.charCn}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Luminous Horizon Divider & Calm Centered DIMENSION Title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 flex w-full flex-col items-center text-center sm:mt-9"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.75, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 h-[2px] w-48 origin-center rounded-full bg-gradient-to-r from-[#FF2A4B] via-white/80 to-[#00F0FF] sm:w-72"
          />

          <div className="font-mono-code text-[10px] tracking-[0.35em] text-white/60 uppercase">
            ANIME SAKUGA &amp; ART CURATION · 12 ICONIC SERIES
          </div>
          <h1 className="mt-2 font-display text-4xl font-black tracking-[0.14em] text-white sm:text-6xl">
            DIMENSION
          </h1>
          <div className="mt-2 text-xs font-bold tracking-[0.26em] text-white/80 sm:text-sm">
            次元燃域 · 二次元动态视觉展
          </div>

          <button
            type="button"
            onClick={enterWithMusic}
            className="mt-6 flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-[#FF2A4B] hover:bg-[#FF2A4B] hover:text-white"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>携 NIGHT DANCER 进入</span>
          </button>
        </motion.div>
      </div>
    </motion.div>,
    document.body
  );
}
