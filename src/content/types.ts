export type PhotoDateStatus = 'verified' | 'approximate' | 'unknown' | 'needs-review';

export type ChapterId = 'celebraciones' | 'horizontes' | 'color-pausas' | 'playas-agua';

export type ChapterFilter = 'all' | ChapterId;

export type AppStage = 'intro' | 'memories' | 'finale';

export type ViewMode = 'constellation' | 'gallery';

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
  /** Concise Spanish caption shown beneath the photo (editable by Fabio) */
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
  /** Keeps low-resolution originals at an editorial passe-partout size in the lightbox */
  lowResolution?: boolean;
  /** Marks extreme aspect ratios so 2D gallery containers never clip important subjects */
  preserveFullFrame?: boolean;
}

export interface AudioConfig {
  /** Set 'auto' to enable automatically when public/audio/fondo.mp3 exists, or true/false explicitly */
  enabled: 'auto' | boolean;
  /** Relative path under public/ (for example 'audio/fondo.mp3') */
  src: string;
  /** Moderate starting volume (0..1) */
  initialVolume: number;
  /** Human-readable track label for accessibility (optional) */
  label: string;
}

export interface AnniversaryContent {
  siteTitle: string;
  brandLabel: string;
  heroPhotoId: string;
  intro: {
    eyebrow: string;
    title: string;
    subtitle: string;
    enterSilentLabel: string;
    enterWithMusicLabel: string;
  };
  navigation: {
    allLabel: string;
    finaleTabLabel: string;
    constellationViewLabel: string;
    galleryViewLabel: string;
    skipToContentLabel: string;
  };
  controls: {
    previousLabel: string;
    nextLabel: string;
    openPhotoLabel: string;
    closeModalLabel: string;
    backToJourneyLabel: string;
    backToStartLabel: string;
    desktopHint: string;
    webglFallbackNotice: string;
    photoCounterLabel: (current: number, total: number) => string;
    imageErrorLabel: string;
  };
  audio: AudioConfig;
  finale: {
    eyebrow: string;
    title: string;
    greeting: string;
    paragraphs: string[];
    closing: string;
    signature: string;
  };
}
