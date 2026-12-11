import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface CharacterSpotlightSectionProps {
  onOpenViewer: (artworkId: string) => void;
}

interface SpotlightChar {
  id: string;
  seriesId: string;
  num: string;
  nameCn: string;
  nameJp: string;
  seriesCn: string;
  arc: string;
  portrait: string;
  backdrop: string;
  artworkId: string;
  accentHex: string;
  quoteJp: string;
  quoteCn: string;
  note: string;
}

const SPOTLIGHT_CHARS: SpotlightChar[] = [
  {
    id: 'luffy',
    seriesId: 'onepiece',
    num: '01',
    nameCn: '蒙奇·D·路飞',
    nameJp: 'モンキー・D・ルフィ',
    seriesCn: '海贼王',
    arc: '解放のドラム // GEAR 5TH',
    portrait: './images/anime/char-onepiece.jpg',
    backdrop: './images/anime/banner-onepiece.jpg',
    artworkId: 'art-char1-onepiece',
    accentHex: '#E11D48',
    quoteJp: '人の夢は！！！終わらねェ！！！！',
    quoteCn: '人的梦想，是不会终结的！！',
    note: '把海图尽头变成伙伴们的宴会场地，永远以毫无杂质的笑容击碎既定宿命。',
  },
  {
    id: 'gojo',
    seriesId: 'jjk',
    num: '02',
    nameCn: '五条悟',
    nameJp: '五条悟',
    seriesCn: '咒术回战',
    arc: '渋谷事変 // 無量空処',
    portrait: './images/anime/char-jjk.jpg',
    backdrop: './images/anime/banner-jjk.jpg',
    artworkId: 'art-char1-jjk',
    accentHex: '#9333EA',
    quoteJp: '大丈夫、僕最強だから。天上天下、唯我独尊。',
    quoteCn: '没事的，因为我是最强的。天上天下，唯我独尊。',
    note: '六眼与无下限交织出的绝对压迫感，摘下眼罩的瞬间让整个画面空气凝固。',
  },
  {
    id: 'frieren',
    seriesId: 'frieren',
    num: '03',
    nameCn: '芙莉莲',
    nameJp: 'フリーレン',
    seriesCn: '葬送的芙莉莲',
    arc: '魂眠の地 // 蒼月草',
    portrait: './images/anime/char-frieren.jpg',
    backdrop: './images/anime/banner-frieren.jpg',
    artworkId: 'art-char1-frieren',
    accentHex: '#0EA5E9',
    quoteJp: 'たった十年一緒に旅をしただけなのに、人間の寿命は短いってわかってたのに。',
    quoteCn: '明明只是同行了短短十年，明明早知道人类的寿命很短暂。',
    note: '跨越千年的时间尺度后，才在重走勇者之路的微风里读懂那些未曾说出口的温柔。',
  },
  {
    id: 'bocchi',
    seriesId: 'bocchi',
    num: '04',
    nameCn: '后藤一里',
    nameJp: '後藤ひとり',
    seriesCn: '孤独摇滚！',
    arc: 'STARRY LIVE // ギターヒーロー',
    portrait: './images/anime/char-bocchi.jpg',
    backdrop: './images/anime/banner-bocchi.jpg',
    artworkId: 'art-char1-bocchi',
    accentHex: '#EC4899',
    quoteJp: '誰とも目を合わせなければ、最高のギターが弾けるのに……！',
    quoteCn: '只要不和任何人对上视线，我就能弹出最强的吉他……！',
    note: '台下社恐到物理融化，踏上狭小地下室聚光灯的那一刻却用失真音墙拯救全场。',
  },
  {
    id: 'naruto',
    seriesId: 'naruto',
    num: '05',
    nameCn: '漩涡鸣人',
    nameJp: 'うずまきナルト',
    seriesCn: '火影忍者疾风传',
    arc: '終末の谷 // 火の意志',
    portrait: './images/anime/char-naruto.jpg',
    backdrop: './images/anime/banner-naruto.jpg',
    artworkId: 'art-char1-naruto',
    accentHex: '#F97316',
    quoteJp: 'まっすぐ自分の言葉は曲げねぇ。それが俺の忍道だ！',
    quoteCn: '笔直向前奔跑、说到做到，这就是我的忍道！',
    note: '从孤身一人的秋千走到火影岩顶端，把整个忍界的孤独都用笨拙而炽热的拳头融化。',
  },
  {
    id: 'tanjiro',
    seriesId: 'demonslayer',
    num: '06',
    nameCn: '灶门炭治郎',
    nameJp: '竈門炭治郎',
    seriesCn: '鬼灭之刃',
    arc: '無限列車 // ヒノカミ神楽',
    portrait: './images/anime/char-demonslayer.jpg',
    backdrop: './images/anime/banner-demonslayer.jpg',
    artworkId: 'art-char1-demonslayer',
    accentHex: '#10B981',
    quoteJp: '心を燃やせ。どれほど打ちのめされても、守るもののために。',
    quoteCn: '燃起心中的火焰吧！无论被打倒多少次，为了守护之人。',
    note: '水面波纹化作斩破黑夜的炽红圆舞，温柔与决意在日轮刀锋上合二为一。',
  },
  {
    id: 'denji',
    seriesId: 'chainsaw',
    num: '07',
    nameCn: '电次',
    nameJp: 'デンジ',
    seriesCn: '链锯人',
    arc: '東京公安 // CHAINSAW',
    portrait: './images/anime/char-chainsaw.jpg',
    backdrop: './images/anime/banner-chainsaw.jpg',
    artworkId: 'art-char1-chainsaw',
    accentHex: '#DC2626',
    quoteJp: '俺の夢はさ、トーストにジャム塗って普通の暮らしをすることだ。',
    quoteCn: '我的梦想啊，就是吃涂满果酱的面包，过上普通的生活。',
    note: '拉响胸前引擎拉环的瞬间，荒诞暴力美学与少年最朴素的渴望轰然对撞。',
  },
  {
    id: 'levi',
    seriesId: 'aot',
    num: '08',
    nameCn: '利威尔',
    nameJp: 'リヴァイ・アッカーマン',
    seriesCn: '进击的巨人',
    arc: '自由の翼 // 人類最強',
    portrait: './images/anime/char-aot.jpg',
    backdrop: './images/anime/banner-aot.jpg',
    artworkId: 'art-char1-aot',
    accentHex: '#84CC16',
    quoteJp: 'お前が悔いが残らない方を自分で選べ。',
    quoteCn: '由你自己来选择不会留下后悔的那一条路。',
    note: '永远在残酷绝望的世界里做出最清醒决断的人，刀锋之外藏着最沉重的温柔。',
  },
];

export function CharacterSpotlightSection({
  onOpenViewer,
}: CharacterSpotlightSectionProps) {
  const [idx, setIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const current = SPOTLIGHT_CHARS[idx];

  const prev = () => {
    soundEngine.playClick();
    setIdx((i) => (i - 1 + SPOTLIGHT_CHARS.length) % SPOTLIGHT_CHARS.length);
  };

  const next = () => {
    soundEngine.playClick();
    setIdx((i) => (i + 1) % SPOTLIGHT_CHARS.length);
  };

  return (
    <section
      id="spotlight"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: nx * 16, y: ny * 10 });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative overflow-hidden border-t border-[var(--line)] py-16 sm:py-24"
    >
      {/* Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 28% 50%, ${current.accentHex}28 0%, transparent 60%)`,
        }}
      />

      {/* Ghosted Vertical Japanese Name */}
      <div
        aria-hidden="true"
        className="vertical-jp pointer-events-none absolute top-10 right-6 hidden font-jp text-7xl font-black tracking-widest text-[var(--ink)] opacity-[0.045] select-none lg:block"
      >
        {current.nameJp}
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* Header */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span className="-skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[9px] font-black text-white">
                第参幕
              </span>
              <span>05 // CHARACTER EDITORIAL · 名角人物志</span>
            </div>
            <h2 className="chromatic-title mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              魂之角色剧场
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2 font-mono-code text-xs text-[var(--muted)]">
              {current.num} / 0{SPOTLIGHT_CHARS.length}
            </span>
            <button
              type="button"
              onClick={prev}
              aria-label="上一位角色"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] transition hover:bg-[var(--pill-bg)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="下一位角色"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] transition hover:bg-[var(--pill-bg)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Editorial Spread */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
          >
            {/* Left: Layered Backdrop + P5 Diagonal Color Slash + Parallax Character Portrait */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto flex max-w-lg items-center justify-center py-4">
                {/* Persona-Style Diagonal Color Slash Ribbon */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-24 w-[115%] -rotate-6 opacity-85"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${current.accentHex} 25%, var(--sig-cyan) 85%, transparent)`,
                  }}
                />
                {/* Muted Wide Backdrop */}
                <div
                  style={{
                    transform: `translate3d(${-tilt.x * 0.4}px, ${-tilt.y * 0.4}px, 0)`,
                    transition: 'transform 0.25s ease-out',
                  }}
                  className="absolute inset-x-0 top-10 bottom-10 overflow-hidden rounded-2xl border border-[var(--line)] opacity-40"
                >
                  <img
                    src={current.backdrop}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg)]/60 via-transparent to-[var(--bg)]/60" />
                </div>

                {/* Crisp Foreground Portrait */}
                <div
                  data-cursor="view"
                  onClick={() => {
                    soundEngine.playLightboxOpen();
                    onOpenViewer(current.artworkId);
                  }}
                  style={{
                    transform: `translate3d(${tilt.x * 0.55}px, ${tilt.y * 0.55}px, 0)`,
                    transition: 'transform 0.2s ease-out',
                  }}
                  className="group relative z-10 aspect-[3/4] w-64 cursor-pointer overflow-hidden rounded-xl border border-white/30 bg-[var(--surface)] shadow-[0_32px_80px_rgba(0,0,0,0.65)] sm:w-76"
                >
                  <img
                    src={current.portrait}
                    alt={current.nameCn}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="pointer-events-none absolute right-4 bottom-3 left-4 flex items-center justify-between text-xs font-bold text-white">
                    <span>{current.seriesCn}</span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] backdrop-blur-md">
                      VIEW
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Editorial Quote & Notes */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--pill-bg)] px-3 py-1 font-mono-code text-[11px]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: current.accentHex }}
                />
                <span>{current.arc}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <h3 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                  {current.nameCn}
                </h3>
                <span className="font-jp text-sm font-bold text-[var(--muted)] sm:text-base">
                  {current.nameJp}
                </span>
              </div>

              <blockquote className="mt-6 border-l-2 pl-5" style={{ borderColor: current.accentHex }}>
                <p className="font-jp text-sm font-bold text-[var(--muted)] sm:text-base">
                  {current.quoteJp}
                </p>
                <p className="mt-2 font-serif-sc text-xl font-black leading-relaxed sm:text-2xl">
                  「{current.quoteCn}」
                </p>
              </blockquote>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                {current.note}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playLightboxOpen();
                    onOpenViewer(current.artworkId);
                  }}
                  className="flex items-center gap-1.5 rounded-full bg-[var(--pill-active-bg)] px-5 py-2.5 text-xs font-bold text-[var(--pill-active-ink)] transition hover:opacity-90"
                >
                  <span>进入该作鉴赏</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Character Thumbnail Reel */}
        <div className="no-scrollbar mt-12 flex items-center gap-3 overflow-x-auto border-t border-[var(--line)] pt-6">
          {SPOTLIGHT_CHARS.map((c, i) => {
            const active = i === idx;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIdx(i);
                }}
                className={`group flex shrink-0 items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 transition-all ${
                  active
                    ? 'border-[var(--ink)] bg-[var(--pill-bg)]'
                    : 'border-[var(--line)] opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={c.portrait}
                  alt={c.nameCn}
                  className="h-9 w-9 rounded-full object-cover object-top"
                />
                <div className="text-left">
                  <div className="text-xs font-bold">{c.nameCn}</div>
                  <div className="font-mono-code text-[10px] text-[var(--muted)]">{c.seriesCn}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
