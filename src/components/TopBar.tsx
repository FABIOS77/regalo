import { Film } from 'lucide-react';
import { anniversaryContent } from '../content/anniversary';
import { AudioControl } from '../features/audio/AudioControl';
import type { AmbientAudioState } from '../features/audio/useAmbientAudio';
import styles from './TopBar.module.css';

interface TopBarProps {
  audio: AmbientAudioState;
  onBackToFilm: () => void;
  shortTitle?: string;
  fullTitle?: string;
}

/**
 * Header used inside the secondary manual exploration gallery (`explore` mode).
 * Uses dedicated compact/full labels so mobile viewports (360px-430px) never truncate with ellipses.
 */
export function TopBar({
  audio,
  onBackToFilm,
  shortTitle = anniversaryContent.shortTitle,
  fullTitle = anniversaryContent.fullTitle,
}: TopBarProps) {
  return (
    <header className={styles.bar}>
      <button
        type="button"
        className={styles.brand}
        onClick={onBackToFilm}
        aria-label={`${fullTitle} — ${anniversaryContent.navigation.backToFilmLabel}`}
      >
        <span className={styles.brandShort}>{shortTitle}</span>
        <span className={styles.brandFull}>{fullTitle}</span>
      </button>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.viewButton} ${styles.viewButtonActive}`}
          onClick={onBackToFilm}
          aria-label={anniversaryContent.navigation.backToFilmLabel}
        >
          <Film size={15} aria-hidden="true" />
          <span className={styles.backShort}>{anniversaryContent.navigation.backToFilmShortLabel}</span>
          <span className={styles.backFull}>{anniversaryContent.navigation.backToFilmLabel}</span>
        </button>

        <AudioControl audio={audio} />
      </div>
    </header>
  );
}
