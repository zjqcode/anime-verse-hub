import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Upload, Plus, Check, Loader2 } from 'lucide-react';
import { ArtworkItem } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';

interface ExpandGalleryDrawerProps {
  open: boolean;
  onClose: () => void;
  onAddArtwork: (item: ArtworkItem) => void;
}

interface SearchResult {
  id: string;
  title: string;
  seriesCn: string;
  seriesJp: string;
  seriesEn: string;
  src: string;
  aspect: 'wide' | 'portrait';
}

export function ExpandGalleryDrawer({ open, onClose, onAddArtwork }: ExpandGalleryDrawerProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [addedSrcs, setAddedSrcs] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const gql = `
        query ($search: String) {
          Page(perPage: 6) {
            media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
              id
              title { romaji native english }
              bannerImage
              coverImage { extraLarge }
            }
          }
        }
      `;
      const res = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query: gql, variables: { search: q } }),
      });
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      const media = json?.data?.Page?.media || [];
      const mapped: SearchResult[] = [];
      for (const m of media) {
        const cn = m.title?.native || m.title?.romaji || q;
        const jp = m.title?.native || q;
        const en = (m.title?.english || m.title?.romaji || q).toUpperCase();
        if (m.coverImage?.extraLarge) {
          mapped.push({
            id: `al-p-${m.id}`,
            title: `${cn} · 官方视觉`,
            seriesCn: cn,
            seriesJp: jp,
            seriesEn: en,
            src: m.coverImage.extraLarge,
            aspect: 'portrait',
          });
        }
        if (m.bannerImage) {
          mapped.push({
            id: `al-b-${m.id}`,
            title: `${cn} · 全景横幅`,
            seriesCn: cn,
            seriesJp: jp,
            seriesEn: en,
            src: m.bannerImage,
            aspect: 'wide',
          });
        }
      }
      if (mapped.length === 0) setError('没有找到匹配的番剧插图，试试英文名如 Bleach / Violet Evergarden。');
      setResults(mapped);
    } catch {
      setError('当前网络无法连接 AniList，可使用下方本地导图功能。');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = (r: SearchResult) => {
    soundEngine.playClick();
    onAddArtwork({
      id: `custom-${r.id}-${Date.now()}`,
      title: r.title,
      seriesId: 'custom',
      seriesCn: r.seriesCn,
      seriesJp: r.seriesJp,
      seriesEn: r.seriesEn,
      src: r.src,
      aspect: r.aspect,
      mood: 'shonen',
      accentHex: '#E11D48',
      quote: r.seriesJp,
      isUserAdded: true,
    });
    setAddedSrcs((prev) => [...prev, r.src]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1400;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.86);

          onAddArtwork({
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: file.name.replace(/\.[^.]+$/, ''),
            seriesId: 'local',
            seriesCn: '个人收藏',
            seriesJp: 'マイコレクション',
            seriesEn: 'PERSONAL ARCHIVE',
            src: dataUrl,
            aspect: w > h * 1.25 ? 'wide' : 'portrait',
            mood: 'shonen',
            accentHex: '#38BDF8',
            quote: '从本地收藏注入次元画廊的专属作品',
            isUserAdded: true,
          });
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[8500] flex justify-end bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
              <div>
                <div className="font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)]">
                  EXPAND ARCHIVE
                </div>
                <h3 className="text-base font-bold">扩展我的次元画廊</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[var(--line)] p-2 hover:bg-[var(--pill-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 border-b border-[var(--line)] p-6">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜任意日漫入库（如 Bleach / Violet Evergarden）"
                  className="flex-1 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-xs outline-none focus:border-[var(--ink)]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-1.5 rounded-full bg-[var(--pill-active-bg)] px-4 py-2 text-xs font-bold text-[var(--pill-active-ink)]"
                >
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                  <span>搜索</span>
                </button>
              </form>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] py-3 text-xs font-bold text-[var(--muted)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                <Upload className="h-4 w-4" />
                <span>从本地电脑导入二次元插画（即时加入所有画廊）</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <div className="grid grid-cols-2 gap-3">
                {results.map((r) => {
                  const added = addedSrcs.includes(r.src);
                  return (
                    <div
                      key={r.id}
                      className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]"
                    >
                      <img src={r.src} alt={r.title} className="aspect-[3/4] w-full object-cover object-top" />
                      <div className="p-2.5">
                        <div className="truncate text-xs font-bold">{r.title}</div>
                        <button
                          type="button"
                          disabled={added}
                          onClick={() => handleImport(r)}
                          className={`mt-2 flex w-full items-center justify-center gap-1 rounded-full py-1 text-[11px] font-bold ${
                            added
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]'
                          }`}
                        >
                          {added ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          <span>{added ? '已入画廊' : '加入画廊'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
