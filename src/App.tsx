import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Play, Pause, Volume2 } from 'lucide-react';
import {
  ArtworkItem,
  GalleryEngine,
  MoodFilter,
  STORAGE_KEYS,
  SurfaceMode,
  readStorage,
  writeStorage,
} from './utils/storage';
import { INITIAL_ARTWORKS } from './data/artworks';
import { soundEngine } from './utils/soundEngine';
import { IntroCurtain } from './components/IntroCurtain';
import { TopBar } from './components/TopBar';
import { EditorialCursor } from './components/EditorialCursor';
import { ChapterRail } from './components/ChapterRail';
import { AnimeFxCanvas } from './components/AnimeFxCanvas';
import { NeonTapeRibbon } from './components/NeonTapeRibbon';
import { SakugaHeaderDivider } from './components/SakugaHeaderDivider';
import { AnimeMadStage } from './components/AnimeMadStage';
import { OrbitalRingGallery } from './components/OrbitalRingGallery';
import { InfiniteCanvasGallery } from './components/InfiniteCanvasGallery';
import { MangaAccordionGallery } from './components/MangaAccordionGallery';
import { CursorTrailStudio } from './components/CursorTrailStudio';
import { UltimateCutInSection } from './components/UltimateCutInSection';
import { GachaSummonSection } from './components/GachaSummonSection';
import { CharacterSpotlightSection } from './components/CharacterSpotlightSection';
import { NeonDanmakuSection } from './components/NeonDanmakuSection';
import { AnimeIndexSection } from './components/AnimeIndexSection';
import { CinemaViewer } from './components/CinemaViewer';
import { ExpandGalleryDrawer } from './components/ExpandGalleryDrawer';

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [engine, setEngine] = useState<GalleryEngine>('mad');
  const [mood, setMood] = useState<MoodFilter>('all');
  const [activeAccentHex, setActiveAccentHex] = useState('#FF2A4B');
  const [surface, setSurface] = useState<SurfaceMode>(() =>
    readStorage(STORAGE_KEYS.SURFACE, 'ink')
  );
  const [customArtworks, setCustomArtworks] = useState<ArtworkItem[]>(() =>
    readStorage(STORAGE_KEYS.CUSTOM_ARTWORKS, [])
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.FAVORITES, ['art-poster-onepiece', 'art-poster-frieren'])
  );
  const [viewerId, setViewerId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [soundState, setSoundState] = useState(soundEngine.getState());

  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    document.documentElement.dataset.surface = surface;
    writeStorage(STORAGE_KEYS.SURFACE, surface);
  }, [surface]);

  useEffect(() => {
    void soundEngine.tryAutoplay();
    return soundEngine.subscribe(() => setSoundState(soundEngine.getState()));
  }, []);

  useEffect(() => {
    document.title = soundState.isPlaying
      ? '♪ NIGHT DANCER · DIMENSION // 次元燃域'
      : 'DIMENSION // 次元燃域 · 高燃二次元剧院';
  }, [soundState.isPlaying]);

  useEffect(() => {
    if (!soundState.isPlaying) {
      document.documentElement.style.setProperty('--beat', '0');
      return;
    }
    let raf = 0;
    const tick = () => {
      const energy = soundEngine.getBeatEnergy();
      document.documentElement.style.setProperty('--beat', energy.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [soundState.isPlaying]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis while IntroCurtain, CinemaViewer, or Drawer is open
  useEffect(() => {
    if (showIntro || viewerId || drawerOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [showIntro, viewerId, drawerOpen]);

  const allArtworks = useMemo(
    () => [...customArtworks, ...INITIAL_ARTWORKS],
    [customArtworks]
  );

  const stageArtworks = useMemo(() => {
    if (mood === 'all') return allArtworks;
    const filtered = allArtworks.filter((a) => a.mood === mood);
    return filtered.length > 0 ? filtered : allArtworks;
  }, [allArtworks, mood]);

  const handleAddArtwork = (item: ArtworkItem) => {
    setCustomArtworks((prev) => {
      const next = [item, ...prev];
      writeStorage(STORAGE_KEYS.CUSTOM_ARTWORKS, next);
      return next;
    });
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeStorage(STORAGE_KEYS.FAVORITES, next);
      return next;
    });
  };

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const replayIntro = () => {
    window.scrollTo({ top: 0 });
    setShowIntro(true);
  };

  return (
    <div className="relative min-h-screen">
      <IntroCurtain show={showIntro} onComplete={handleIntroComplete} />

      {/* Subtle Film Grain + Global Anime Particles & Click Impact Sparks */}
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-[100]" />
      <AnimeFxCanvas />
      <EditorialCursor />
      <ChapterRail accentHex={activeAccentHex} />

      <TopBar
        engine={engine}
        onChangeEngine={setEngine}
        mood={mood}
        onChangeMood={setMood}
        surface={surface}
        onToggleSurface={() => setSurface((s) => (s === 'ink' ? 'paper' : 'ink'))}
        onOpenDrawer={() => setDrawerOpen(true)}
        activeAccentHex={activeAccentHex}
      />

      {/* Sleek Autoplay Unlock Prompt */}
      <AnimatePresence>
        {soundState.autoplayBlocked && !soundState.isPlaying && !showIntro && (
          <motion.button
            type="button"
            onClick={() => void soundEngine.play()}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-4 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--sig-crimson)] bg-black/85 px-4 py-2 text-xs font-bold text-white shadow-[0_0_25px_rgba(255,42,75,0.45)] backdrop-blur-xl"
          >
            <Volume2 className="h-3.5 w-3.5 animate-pulse text-[var(--sig-crimson)]" />
            <span>点击页面任意处 · 立即响起《NIGHT DANCER》</span>
          </motion.button>
        )}
      </AnimatePresence>

      <main>
        {/* Act 1: 4-in-1 Full-Viewport Dynamic Interactive Stage */}
        <div id="exhibition">
          <AnimatePresence mode="wait">
            {engine === 'mad' && (
              <motion.div
                key="mad"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <AnimeMadStage
                  mood={mood}
                  onChangeMood={setMood}
                  onActiveAccentChange={setActiveAccentHex}
                  onOpenViewer={setViewerId}
                />
              </motion.div>
            )}
            {engine === 'orbital' && (
              <motion.div
                key="orbital"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <OrbitalRingGallery
                  items={stageArtworks}
                  mood={mood}
                  onChangeMood={setMood}
                  onActiveAccentChange={setActiveAccentHex}
                  onOpenViewer={setViewerId}
                />
              </motion.div>
            )}
            {engine === 'canvas' && (
              <motion.div
                key="canvas"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <InfiniteCanvasGallery items={stageArtworks} onOpenViewer={setViewerId} />
              </motion.div>
            )}
            {engine === 'accordion' && (
              <motion.div
                key="accordion"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <MangaAccordionGallery
                  items={stageArtworks}
                  mood={mood}
                  onOpenViewer={setViewerId}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <NeonTapeRibbon variant="crimson" />

        {/* Act 2: Kinetic Cursor Trail Studio */}
        <CursorTrailStudio items={allArtworks} onOpenViewer={setViewerId} />

        <SakugaHeaderDivider cutNumber="03" label="ULTIMATE ANIME CUT-IN" accent="var(--sig-crimson)" />

        {/* Act 3: Ultimate Anime Cut-In Trigger */}
        <UltimateCutInSection />

        <NeonTapeRibbon variant="cyan" reverse />

        {/* Act 4: Holographic Gacha Summon Altar */}
        <GachaSummonSection items={allArtworks} onOpenViewer={setViewerId} />

        <SakugaHeaderDivider cutNumber="05" label="CHARACTER EDITORIAL" accent="var(--sig-cyan)" />

        {/* Act 5: Character Editorial Spotlight */}
        <CharacterSpotlightSection onOpenViewer={setViewerId} />

        <SakugaHeaderDivider cutNumber="06" label="SHIBUYA NEON DANMAKU" accent="var(--sig-volt)" />

        {/* Act 6: Shibuya Midnight Neon Danmaku */}
        <NeonDanmakuSection />

        <SakugaHeaderDivider cutNumber="07" label="ARCHIVE INDEX" accent="var(--sig-crimson)" />

        {/* Act 7: Editorial Hover-Reveal Anime Index */}
        <AnimeIndexSection onOpenViewer={setViewerId} />
      </main>

      {/* Refined 3-Column Exhibition Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--surface)]/50 py-12">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 sm:px-8 md:grid-cols-3">
          {/* Col 1: Brand & Replay Intro */}
          <div>
            <div className="flex items-center gap-2">
              <span className="-skew-x-12 bg-[var(--sig-crimson)] px-1.5 py-0.5 font-jp text-[10px] font-black text-white">
                次元
              </span>
              <span className="chromatic-title font-display text-xl font-extrabold tracking-[0.14em]">
                DIMENSION // 次元燃域
              </span>
            </div>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--muted)]">
              集结 12 部知名日本动漫的动态剧场与数字展厅——高燃剧场、3D 环幕、12 条刀光分镜、全屏奥义与全息抽卡。
            </p>
            <button
              type="button"
              onClick={replayIntro}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-1.5 text-xs font-bold transition hover:bg-[var(--pill-active-bg)] hover:text-[var(--pill-active-ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>重播开场动画</span>
            </button>
          </div>

          {/* Col 2: Quick Jump Modes & Chapters */}
          <div>
            <div className="font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
              EXHIBITION CHAPTERS
            </div>
            <div className="mt-3 grid grid-cols-2 gap-y-2 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setEngine('mad');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                00 高燃剧场
              </button>
              <button
                type="button"
                onClick={() => {
                  setEngine('orbital');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                01 3D 环幕展厅
              </button>
              <button
                type="button"
                onClick={() => {
                  setEngine('canvas');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                02 无限拖动画布
              </button>
              <button
                type="button"
                onClick={() => {
                  setEngine('accordion');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                03 刀光分镜画卷
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('ultimates')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                04 奥义必杀发动台
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('gacha')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                05 次元召唤祭坛
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('spotlight')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                06 魂之角色剧场
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('danmaku')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="text-left text-[var(--muted)] hover:text-[var(--ink)]"
              >
                07 涩谷深夜弹幕
              </button>
            </div>
          </div>

          {/* Col 3: NIGHT DANCER Official Jukebox Deck & Stats */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="font-mono-code text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
                THEME SONG // imase — NIGHT DANCER
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={soundState.coverSrc}
                    alt="NIGHT DANCER"
                    className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{soundState.title}</div>
                    <div className="truncate font-mono-code text-[10px] text-[var(--muted)]">
                      {soundState.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => soundEngine.togglePlay()}
                    aria-label={soundState.isPlaying ? '暂停音乐' : '播放音乐'}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--sig-crimson)] text-white"
                  >
                    {soundState.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between font-mono-code text-[11px] text-[var(--muted)]">
              <span>{allArtworks.length} ARCHIVED WORKS</span>
              <span>{favorites.length} FAVORITED ♥</span>
            </div>
          </div>
        </div>
      </footer>

      <CinemaViewer
        items={allArtworks}
        activeId={viewerId}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onSelect={setViewerId}
        onClose={() => setViewerId(null)}
      />

      <ExpandGalleryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onAddArtwork={handleAddArtwork}
      />
    </div>
  );
}

export default App;
