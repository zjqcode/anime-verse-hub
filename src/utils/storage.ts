export type SurfaceMode = 'ink' | 'paper';
export type GalleryEngine = 'mad' | 'orbital' | 'canvas' | 'accordion';
export type MoodFilter = 'all' | 'shonen' | 'dark' | 'fantasy' | 'music';

export interface ArtworkItem {
  id: string;
  title: string;
  seriesId: string;
  seriesCn: string;
  seriesJp: string;
  seriesEn: string;
  src: string;
  aspect: 'wide' | 'portrait' | 'square';
  mood: Exclude<MoodFilter, 'all'>;
  accentHex: string;
  quote: string;
  isUserAdded?: boolean;
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const STORAGE_KEYS = {
  CUSTOM_ARTWORKS: 'dimension_custom_artworks_v2',
  SURFACE: 'dimension_surface_v2',
  FAVORITES: 'dimension_favorites_v2',
};
