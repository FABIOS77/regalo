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
 * Semantic HTML overlay delivering crisp subtitles, the sculptural 35 opening statement,
 * the authentic foto-08 "32 -> 35" visual bridge, and accessible active-photo description in 3D mode.
 */
export function FilmOverlay({
  filmState,
  scene,
  beat,
  photo,
  reducedMotion,
  is3DMode,
}: FilmOverlayProps) {
  if (filmState === 'ending' || filmState === 'completed') {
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
  const showEpigraph = scene.epigraph && beat && beat.photoId === scene.beats[0]?.photoId;
  const captionText = beat?.numberBridge?.message ?? beat?.subtitleOverride ?? photo?.caption ?? '';

  return (
    <div className={styles.overlay}>
      <div className={styles.scrim} aria-hidden="true" />

      {is3DMode && photo && <p className="sr-only">{photo.alt}</p>}

      <div aria-live="polite" aria-atomic="true">
        {isScene1 ? (
          <div key={scene.id} className={styles.statementBox}>
            <p className={styles.eyebrow}>{storyContent.eyebrow}</p>
            <p className={styles.statement}>{scene.statement}</p>
          </div>
        ) : isScene2 ? (
          <div key={scene.id} className={styles.statementBox}>
            <p className={styles.statement}>{beat?.subtitleOverride ?? scene.statement}</p>
          </div>
        ) : (
          <div key={`${scene.id}-${beat?.photoId ?? 'none'}`} className={styles.captionBox}>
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
