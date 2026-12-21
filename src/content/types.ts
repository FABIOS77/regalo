export type PhotoDateStatus = 'verified' | 'approximate' | 'unknown' | 'needs-review';

export type ChapterId =
  | 'el-comienzo'
  | 'celebraciones'
  | 'horizontes'
  | 'color-pausas'
  | 'playas-agua';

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
  /** Optional minimum display duration in seconds for adaptive film pacing */
  minDurationSec?: number;
  /** Optional explicit duration override in seconds for adaptive film pacing */
  readingDurationSec?: number;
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

export interface StoryBeatDraft {
  photoId: string;
  /** Overrides photo.caption as the film narrative subtitle when provided */
  subtitleOverride?: string;
  /** Special visual bridge (e.g. foto-08 cake "32" -> "35") */
  numberBridge?: {
    from: string;
    to: string;
    message: string;
  };
  /** Optional minimum beat duration in seconds */
  minDurationSec?: number;
  /** Optional explicit beat duration override in seconds */
  readingDurationSec?: number;
}

export interface StorySceneDraft {
  id: StorySceneId;
  order: number;
  label: string;
  /** Compact chapter title for narrow mobile headers (< 640px) to prevent ellipsis truncation */
  shortLabel: string;
  statement?: string;
  epigraph?: string;
  /** Optional minimum duration in seconds (useful for beat-less opening/closing scenes) */
  minDurationSec?: number;
  /** Optional explicit duration override in seconds */
  readingDurationSec?: number;
  beats: StoryBeatDraft[];
}

export interface StorySceneBeat extends StoryBeatDraft {
  startSec: number;
  endSec: number;
  durationSec: number;
  wordCount: number;
}

export interface StorySceneDefinition {
  id: StorySceneId;
  order: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  label: string;
  shortLabel: string;
  statement?: string;
  epigraph?: string;
  beats: StorySceneBeat[];
}

export interface TimelineStop {
  id: string;
  sceneId: StorySceneId;
  photoId: string | null;
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface ComputedFilmTimeline {
  scenes: StorySceneDefinition[];
  sceneById: Record<StorySceneId, StorySceneDefinition>;
  stops: TimelineStop[];
  sceneMarkersSec: number[];
  totalDurationSec: number;
  endingStartSec: number;
  letterRevealSec: number;
  completedSec: number;
}

export interface AnniversaryContent {
  siteTitle: string;
  brandLabel: string;
  /** Full editorial header title for tablet/desktop (>= 640px) */
  fullTitle: string;
  /** Compact editorial header title for narrow mobile viewports (< 480px) */
  shortTitle: string;
  heroPhotoId: string;
  navigation: {
    allLabel: string;
    finaleTabLabel: string;
    backToFilmLabel: string;
    backToFilmShortLabel: string;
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
