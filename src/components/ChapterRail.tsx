import { useEffect, useState } from 'react';

interface ChapterRailProps {
  accentHex: string;
}

const CHAPTERS = [
  { id: 'exhibition', label: '01 展厅' },
  { id: 'trail-studio', label: '02 残影' },
  { id: 'ultimates', label: '03 奥义' },
  { id: 'gacha', label: '04 抽卡' },
  { id: 'spotlight', label: '05 角色' },
  { id: 'danmaku', label: '06 弹幕' },
  { id: 'anime-index', label: '07 索引' },
];

export function ChapterRail({ accentHex }: ChapterRailProps) {
  const [active, setActive] = useState('exhibition');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActive(entry.target.id);
          }
        }
      },
      { threshold: 0.25 }
    );

    CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-label="章节导航"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
    >
      {CHAPTERS.map((ch) => {
        const isCurrent = active === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => {
              if (ch.id === 'exhibition') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="group flex items-center gap-2.5 text-right"
          >
            <span
              className={`font-mono-code text-[10px] transition-all ${
                isCurrent
                  ? 'opacity-100 text-[var(--ink)] font-bold'
                  : 'opacity-0 text-[var(--muted)] group-hover:opacity-80'
              }`}
            >
              {ch.label}
            </span>
            <span
              className={`block h-[2px] rounded-full transition-all duration-300 ${
                isCurrent ? 'w-6' : 'w-2.5 bg-[var(--line-strong)] group-hover:w-4'
              }`}
              style={isCurrent ? { backgroundColor: accentHex } : undefined}
            />
          </button>
        );
      })}
    </aside>
  );
}
