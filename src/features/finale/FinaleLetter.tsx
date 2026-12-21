import { Images, RotateCcw } from 'lucide-react';
import { filmTimeline, storyContent } from '../../content/story';
import type { MemoryPhoto } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import styles from './FinaleLetter.module.css';

interface FinaleLetterProps {
  photos: MemoryPhoto[];
  showMosaic: boolean;
  showLetterCard: boolean;
  showActions: boolean;
  onReplay: () => void;
  onExplore: () => void;
}

export function FinaleLetter({
  photos,
  showMosaic,
  showLetterCard,
  showActions,
  onReplay,
  onExplore,
}: FinaleLetterProps) {
  const closingStatement = filmTimeline.sceneById['la-historia-continua'].statement;

  if (!showLetterCard) {
    return (
      <section className={styles.statementScreen} aria-labelledby="finale-title">
        <span className="sr-only" aria-live="polite">
          {storyContent.finale.title}. {closingStatement}
        </span>
        <div className={styles.statementOnly}>
          <p className={styles.eyebrow}>{storyContent.finale.eyebrow}</p>
          <h1 id="finale-title" tabIndex={-1} className={styles.statementTitle}>
            {storyContent.finale.title}
          </h1>
          <p className={styles.statementText}>{closingStatement}</p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.screen} aria-labelledby="finale-title">
      {showMosaic && (
        <div className={styles.mosaicStrip} aria-hidden="true">
          {photos.map((photo) => (
            <img
              key={photo.id}
              className={`${styles.mosaicTile} ${photo.preserveFullFrame ? styles.mosaicTileContain : ''}`}
              src={resolveAssetUrl(photo.thumbnail)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      )}

      <article className={styles.card}>
        <span className="sr-only" aria-live="polite">
          {showActions
            ? `${storyContent.finale.title}. Historia completada; carta disponible.`
            : `${storyContent.finale.title}. Carta de aniversario.`}
        </span>
        <p className={styles.eyebrow}>{storyContent.finale.eyebrow}</p>
        <h1 id="finale-title" tabIndex={-1} className={styles.title}>
          {storyContent.finale.title}
        </h1>
        <p className={styles.bridgeLine}>{closingStatement}</p>
        <div className={styles.rule} aria-hidden="true" />

        <div className={styles.letter}>
          <p className={styles.greeting}>{storyContent.finale.greeting}</p>
          {storyContent.finale.paragraphs.map((paragraph, idx) => (
            <p key={idx} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
          <div className={styles.signatureBlock}>
            <p className={styles.closing}>{storyContent.finale.closing}</p>
            <p className={styles.signature}>{storyContent.finale.signature}</p>
          </div>
        </div>

        {showActions && (
          <div className={styles.actions}>
            <button type="button" className={styles.primaryButton} onClick={onReplay}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>{storyContent.finale.actions.replayLabel}</span>
            </button>
            <button type="button" className={styles.secondaryButton} onClick={onExplore}>
              <Images size={16} aria-hidden="true" />
              <span>{storyContent.finale.actions.exploreLabel}</span>
            </button>
          </div>
        )}
      </article>
    </section>
  );
}
