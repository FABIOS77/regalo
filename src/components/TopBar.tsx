import { Film } from 'lucide-react';
import { anniversaryContent } from '../content/anniversary';
import { AudioControl } from '../features/audio/AudioControl';
import type { AmbientAudioState } from '../features/audio/useAmbientAudio';
import styles from './TopBar.module.css';

interface TopBarProps {
  audio: AmbientAudioState;
  onBackToFilm: () => void;
}

/**
 * Header used only inside the secondary manual exploration gallery (`explore` mode).
 */
export function TopBar({ audio, onBackToFilm }: TopBarProps) {
  return (
    <header className={styles.bar}>
      <button
        type="button"
        className={styles.brand}
        onClick={onBackToFilm}
        aria-label={`${anniversaryContent.brandLabel} — ${anniversaryContent.navigation.backToFilmLabel}`}
      >
        {anniversaryContent.brandLabel}
      </button>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.viewButton} ${styles.viewButtonActive}`}
          onClick={onBackToFilm}
        >
          <Film size={15} aria-hidden="true" />
          <span>{anniversaryContent.navigation.backToFilmLabel}</span>
        </button>

        <AudioControl audio={audio} />
      </div>
    </header>
  );
}
