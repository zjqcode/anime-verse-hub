interface NeonTapeRibbonProps {
  variant?: 'crimson' | 'cyan';
  reverse?: boolean;
}

const TAPE_ITEMS = [
  'ONE PIECE 海贼王',
  '呪術廻戦 JUJUTSU KAISEN',
  '葬送のフリーレン',
  'ぼっち・ざ・ろっく！',
  'チェンソーマン CHAINSAW MAN',
  '鬼滅の刃',
  'NIGHT DANCER // 117 BPM',
  '進撃の巨人',
  'EVANGELION',
  'ハイキュー!!',
  'SPY×FAMILY',
  '銀魂',
];

export function NeonTapeRibbon({ variant = 'crimson', reverse = false }: NeonTapeRibbonProps) {
  const doubled = [...TAPE_ITEMS, ...TAPE_ITEMS, ...TAPE_ITEMS];
  const bg = variant === 'crimson' ? 'bg-[var(--sig-crimson)] text-white' : 'bg-[var(--sig-cyan)] text-[#07070B]';
  const tilt = variant === 'crimson' ? '-rotate-[0.7deg]' : 'rotate-[0.7deg]';

  return (
    <div aria-hidden="true" className="relative z-20 overflow-hidden py-3 select-none">
      <div
        className={`w-[104%] -ml-[2%] border-y-2 border-black/80 py-2 shadow-lg ${bg} ${tilt}`}
      >
        <div
          className="inline-flex items-center gap-6 whitespace-nowrap will-change-transform"
          style={{
            animation: `tape-scroll 28s linear infinite`,
            animationDirection: reverse ? 'reverse' : 'normal',
          }}
        >
          {doubled.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-5 font-display text-xs font-extrabold tracking-[0.16em] uppercase sm:text-sm"
            >
              <span>{item}</span>
              <span className="font-jp text-[11px] opacity-80">★</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
