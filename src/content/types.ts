export type PhotoDateStatus = 'verified' | 'approximate' | 'unknown' | 'needs-review';

export type ChapterId = 'celebraciones' | 'horizontes' | 'color-pausas' | 'playas-agua';

export type ChapterFilter = 'all' | ChapterId;

export type AppMode = 'film' | 'explore';

export type FilmState = 'loading' | 'playing' | 'paused' | 'ending' | 'completed';

export type StorySceneId =
  | 'el-numero'
  | 'album-cobra-vida'
  | 'celebraciones'
  | 'lugares-horizontes'
  | 'pequenos-momentos'
  | 'junto-al-agua'
  | 'la-historia-continua';

export interface ChapterDefinition {
  id: ChapterId;
  shortLabel: string;
  title: string;
  epigraph: string;
}

export interface MemoryPhoto {
  /** Stable identifier mapped to public/images/{thumbs,full}/{id}.webp */
  id: string;
  /** Relative asset path under public/ (resolved with Vite BASE_URL) */
  src: string;
  /** Lightweight thumbnail path under public/ (resolved with Vite BASE_URL) */
  thumbnail: string;
  /** Accessible alternative description */
  alt: string;
  /** Concise Spanish caption used in film subtitles & gallery (editable by Fabio) */
  caption: string;
  /** Thematic chapter (no forced chronology) */
  category: ChapterId;
  /** Native display dimensions of the public full derivative */
  width: number;
  height: number;
  /** Optional display date label; shown in UI ONLY when dateStatus === 'verified' or showDateLabel === true */
  dateLabel?: string;
  /** Explicitly controls whether dateLabel is rendered */
  showDateLabel?: boolean;
  /** Reliability status of the capture date */
  dateStatus: PhotoDateStatus;
  /** Display order within the full collection (1..N) */
  sortOrder: number;
  /** Keeps low-resolution originals at an editorial passe-partout size in 3D and lightbox */
  lowResolution?: boolean;
  /** Marks extreme aspect ratios so 2D/3D containers never clip important subjects */
  preserveFullFrame?: boolean;
}

export interface AudioConfig {
  /** Set 'auto' to enable automatically when public/audio/fondo.mp3 exists, or true/false explicitly */
  enabled: 'auto' | boolean;
  /** Relative path under public/ (for example 'audio/fondo.mp3') */
  src: string;
  /** Moderate starting volume (0..1) */
  initialVolume: number;
  /** Human-readable track label for accessibility */
  label: string;
}

export interface StorySceneBeat {
  photoId: string;
  startSec: number;
  endSec: number;
  /** Overrides photo.caption as the film narrative subtitle when provided */
  subtitleOverride?: string;
  /** Special visual bridge (e.g. foto-08 cake "32" -> "35") */
  numberBridge?: {
    from: string;
    to: string;
    message: string;
  };
}

export interface StorySceneDefinition {
  id: StorySceneId;
  order: number;
  startSec: number;
  endSec: number;
  label: string;
  statement?: string;
  epigraph?: string;
  beats: StorySceneBeat[];
}

export interface AnniversaryContent {
  siteTitle: string;
  brandLabel: string;
  heroPhotoId: string;
  navigation: {
    allLabel: string;
    finaleTabLabel: string;
    backToFilmLabel: string;
    skipToContentLabel: string;
  };
  controls: {
    previousLabel: string;
    nextLabel: string;
    openPhotoLabel: string;
    closeModalLabel: string;
    webglFallbackNotice: string;
    photoCounterLabel: (current: number, total: number) => string;
    imageErrorLabel: string;
  };
  audio: AudioConfig;
}
