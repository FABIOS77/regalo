import { LayoutGrid, Sparkles } from 'lucide-react';
import { anniversaryContent } from '../content/anniversary';
import type { ViewMode } from '../content/types';
import { AudioControl } from '../features/audio/AudioControl';
import type { AmbientAudioState } from '../features/audio/useAmbientAudio';
import styles from './TopBar.module.css';

interface TopBarProps {
  viewMode: ViewMode;
  webglAvailable: boolean;
  showViewToggle: boolean;
  audio: AmbientAudioState;
  onChangeView: (mode: ViewMode) => void;
  onGoIntro: () => void;
}

export function TopBar({
  viewMode,
  webglAvailable,
  showViewToggle,
  audio,
  onChangeView,
  onGoIntro,
}: TopBarProps) {
  return (
    <header className={styles.bar}>
      <button type="button" className={styles.brand} onClick={onGoIntro}>
        {anniversaryContent.brandLabel}
      </button>

      <div className={styles.actions}>
        {showViewToggle && webglAvailable && (
          <div className={styles.viewSwitch} role="group" aria-label="Modo de visualización">
            <button
              type="button"
              className={`${styles.viewButton} ${viewMode === 'constellation' ? styles.viewButtonActive : ''}`}
              onClick={() => onChangeView('constellation')}
              aria-pressed={viewMode === 'constellation'}
              aria-label={anniversaryContent.navigation.constellationViewLabel}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span className={styles.viewLabel}>
                {anniversaryContent.navigation.constellationViewLabel}
              </span>
            </button>
            <button
              type="button"
              className={`${styles.viewButton} ${viewMode === 'gallery' ? styles.viewButtonActive : ''}`}
              onClick={() => onChangeView('gallery')}
              aria-pressed={viewMode === 'gallery'}
              aria-label={anniversaryContent.navigation.galleryViewLabel}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span className={styles.viewLabel}>
                {anniversaryContent.navigation.galleryViewLabel}
              </span>
            </button>
          </div>
        )}

        <AudioControl audio={audio} />
      </div>
    </header>
  );
}
