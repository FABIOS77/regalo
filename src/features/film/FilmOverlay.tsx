import { storyContent } from '../../content/story';
import type {
  FilmState,
  MemoryPhoto,
  StorySceneBeat,
  StorySceneDefinition,
} from '../../content/types';
import styles from './FilmOverlay.module.css';

interface FilmOverlayProps {
  filmState: FilmState;
  scene: StorySceneDefinition;
  beat: StorySceneBeat | null;
  photo: MemoryPhoto | null;
  reducedMotion: boolean;
  is3DMode: boolean;
}

/**
 * Semantic HTML overlay delivering elevated, high-contrast captions positioned in the
 * dedicated caption safe zone directly below the active photograph and well above the HUD.
 */
export function FilmOverlay({
  filmState,
  scene,
  beat,
  photo,
  reducedMotion,
  is3DMode,
}: FilmOverlayProps) {
  if (filmState === 'ending' || filmState === 'completed' || scene.order === 7) {
    return null;
  }

  if (filmState === 'loading') {
    return (
      <div className={styles.overlay} role="status" aria-live="polite">
        <p className={styles.loadingChip}>{storyContent.hud.loadingLabel}</p>
      </div>
    );
  }

  const isScene1 = scene.order === 1;
  const isScene2 = scene.order === 2;
  const showEpigraph = Boolean(scene.epigraph && beat && beat.photoId === scene.beats[0]?.photoId);
  const captionText = beat?.numberBridge?.message ?? beat?.subtitleOverride ?? photo?.caption ?? '';

  if (!isScene1 && !isScene2 && !captionText && !showEpigraph && !beat?.numberBridge) {
    return null;
  }

  return (
    <div className={`${styles.overlay} ${isScene1 ? styles.overlayOpening : ''}`}>
      <div className={styles.scrim} aria-hidden="true" />

      {is3DMode && photo && <p className="sr-only">{photo.alt}</p>}

      <div className={styles.liveRegion} aria-live="polite" aria-atomic="true">
        {isScene1 ? (
          <div key={scene.id} className={styles.statementBox}>
            <p className={styles.eyebrow}>{storyContent.eyebrow}</p>
            <p className={styles.statement}>{scene.statement}</p>
          </div>
        ) : isScene2 ? (
          <div key={scene.id} className={`${styles.captionCard} ${styles.statementCard}`}>
            <p className={styles.statementCompact}>{beat?.subtitleOverride ?? scene.statement}</p>
          </div>
        ) : (
          <div
            key={`${scene.id}-${beat?.photoId ?? 'none'}`}
            className={`${styles.captionCard} ${showEpigraph ? styles.captionCardWide : ''}`}
          >
            {beat?.numberBridge && (
              <div className={styles.numberBridge} aria-hidden="true">
                <span className={styles.bridgeFrom}>{beat.numberBridge.from}</span>
                <span className={styles.bridgeLine} />
                <span className={styles.bridgeTo}>{beat.numberBridge.to}</span>
              </div>
            )}
            {showEpigraph && !beat?.numberBridge && (
              <p className={styles.epigraph}>{scene.epigraph}</p>
            )}
            {captionText && <p className={styles.caption}>{captionText}</p>}
          </div>
        )}
      </div>

      {reducedMotion && isScene1 && (
        <p className={styles.reducedBadge}>{storyContent.hud.reducedMotionNotice}</p>
      )}
    </div>
  );
}
