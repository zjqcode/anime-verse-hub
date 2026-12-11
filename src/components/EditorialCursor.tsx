import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

type CursorKind = 'default' | 'drag' | 'view';

export function EditorialCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [kind, setKind] = useState<CursorKind>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 460, damping: 32, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 460, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX + 18);
      rawY.set(e.clientY + 18);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const el = target?.closest('[data-cursor]') as HTMLElement | null;
      const nextKind = (el?.dataset.cursor as CursorKind) || 'default';
      setKind(nextKind);
    };

    const onLeave = () => setVisible(false);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [rawX, rawY]);

  if (!enabled || !visible || kind === 'default') return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      className="pointer-events-none fixed top-0 left-0 z-[9990] hidden sm:block select-none"
    >
      <div className="rounded-full border border-white/30 bg-black/75 px-2.5 py-0.5 font-mono-code text-[10px] font-bold tracking-wider text-white backdrop-blur-md shadow-lg">
        {kind === 'drag' ? 'DRAG ↔' : 'VIEW ↗'}
      </div>
    </motion.div>
  );
}
