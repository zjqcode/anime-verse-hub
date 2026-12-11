import { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { readStorage, writeStorage } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface NeonDanmaku {
  id: string;
  text: string;
  tag: string;
  color: string;
  isUser?: boolean;
}

const DANMAKU_KEY = 'dimension_danmaku_v2';

const TAG_OPTIONS = [
  { label: '海贼王', color: '#FF2A4B' },
  { label: '咒术回战', color: '#A855F7' },
  { label: '芙莉莲', color: '#00F0FF' },
  { label: '孤独摇滚', color: '#EC4899' },
  { label: '链锯人', color: '#E8FF2A' },
  { label: '鬼灭之刃', color: '#10B981' },
];

const INITIAL_NEON_DANMAKU: NeonDanmaku[] = [
  { id: 'nd1', text: '我是要成为海贼王的男人！！', tag: '海贼王', color: '#FF2A4B' },
  { id: 'nd2', text: '天上天下、唯我独尊。無量空処！', tag: '咒术回战', color: '#A855F7' },
  { id: 'nd3', text: '如果是勇者辛美尔的话，他一定会这么做的。', tag: '芙莉莲', color: '#00F0FF' },
  { id: 'nd4', text: '下北泽 STARRY 今晚吉他手社恐大爆发！！', tag: '孤独摇滚', color: '#EC4899' },
  { id: 'nd5', text: 'NIGHT DANCER 循环根本停不下来 ♪', tag: '深夜电波', color: '#E8FF2A' },
  { id: 'nd6', text: '全集中 · 火之神神乐 · 圆舞！！', tag: '鬼灭之刃', color: '#10B981' },
  { id: 'nd7', text: '只要有树叶飞舞的地方，火就会燃烧。', tag: '火影忍者', color: '#F97316' },
  { id: 'nd8', text: '献出心脏吧！！塔塔开！！', tag: '进击的巨人', color: '#84CC16' },
  { id: 'nd9', text: '人の夢は終わらねェ！！', tag: '海贼王', color: '#FF2A4B' },
  { id: 'nd10', text: '99% 是宝箱怪但那 1% 的魔导书万一是真的呢！', tag: '芙莉莲', color: '#00F0FF' },
  { id: 'nd11', text: '拉响引擎拉环——链锯人出击！！', tag: '链锯人', color: '#E8FF2A' },
  { id: 'nd12', text: 'あんたバカァ？！二号机同步率 100%！', tag: 'EVA', color: '#FF2A4B' },
];

export function NeonDanmakuSection() {
  const [items, setItems] = useState<NeonDanmaku[]>(() =>
    readStorage(DANMAKU_KEY, INITIAL_NEON_DANMAKU)
  );
  const [text, setText] = useState('');
  const [selectedTag, setSelectedTag] = useState(TAG_OPTIONS[0]);

  const lanes = useMemo(() => {
    const out: [NeonDanmaku[], NeonDanmaku[], NeonDanmaku[]] = [[], [], []];
    items.forEach((item, i) => out[i % 3].push(item));
    return out;
  }, [items]);

  const handleEmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = text.trim();
    if (!val) return;
    soundEngine.playDomainSlash();
    const next: NeonDanmaku[] = [
      {
        id: `u-${Date.now()}`,
        text: val,
        tag: selectedTag.label,
        color: selectedTag.color,
        isUser: true,
      },
      ...items,
    ];
    setItems(next);
    writeStorage(DANMAKU_KEY, next);
    setText('');
  };

  return (
    <section id="danmaku" className="relative overflow-hidden border-t border-[var(--line)] py-16 sm:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span className="-skew-x-12 bg-[var(--sig-cyan)] px-1.5 py-0.5 font-jp text-[9px] font-black text-black">
                弾幕
              </span>
              <span>SHIBUYA NIGHT LED WALL // 涩谷深夜弹幕巨幕</span>
            </div>
            <h2 className="chromatic-title mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              涩谷深夜弹幕巨幕
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)] sm:text-sm">
            选择作品霓虹色标，把你的二次元热血台词射上大屏
          </p>
        </div>

        {/* Glowing LED Mega-Screen */}
        <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#050508] py-7 shadow-[0_0_50px_rgba(0,240,255,0.08)]">
          <div className="halftone-stage pointer-events-none absolute inset-0 opacity-[0.06]" />
          <div className="relative z-10 space-y-4">
            {lanes.map((lane, lIdx) => {
              const doubled = [...lane, ...lane];
              const dur = lIdx === 0 ? 32 : lIdx === 1 ? 38 : 28;
              return (
                <div key={lIdx} className="overflow-hidden whitespace-nowrap">
                  <div
                    className="inline-flex gap-4 will-change-transform"
                    style={{
                      animation: `tape-scroll ${dur}s linear infinite`,
                      animationDirection: lIdx === 1 ? 'reverse' : 'normal',
                    }}
                  >
                    {doubled.map((d, idx) => (
                      <div
                        key={`${d.id}-${idx}`}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold sm:text-sm ${
                          d.isUser
                            ? 'border-white bg-white/15 text-white shadow-[0_0_16px_rgba(255,255,255,0.25)]'
                            : 'border-white/15 bg-black/60 text-white/90'
                        }`}
                      >
                        <span
                          className="-skew-x-12 px-1.5 py-0.5 font-mono-code text-[10px] font-black text-black"
                          style={{ backgroundColor: d.color }}
                        >
                          {d.tag}
                        </span>
                        <span>{d.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Single-Line Sleek Neon Launcher */}
        <form
          onSubmit={handleEmit}
          className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/80 p-3 sm:flex-row sm:items-center"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {TAG_OPTIONS.map((t) => {
              const active = selectedTag.label === t.label;
              return (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setSelectedTag(t)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-black transition ${
                    active ? 'text-black' : 'border border-[var(--line)] text-[var(--muted)]'
                  }`}
                  style={active ? { backgroundColor: t.color } : undefined}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-1 gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="发射你的动漫名台词弹幕..."
              className="flex-1 rounded-full border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-2 text-xs font-medium outline-none focus:border-[var(--sig-cyan)]"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-full bg-[var(--sig-crimson)] px-5 py-2 text-xs font-black text-white transition hover:scale-105"
            >
              <Send className="h-3.5 w-3.5" />
              <span>发射</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
