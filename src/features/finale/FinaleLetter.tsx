import { useEffect, useRef } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import gsap from 'gsap';
import { anniversaryContent } from '../../content/anniversary';
import type { MemoryPhoto } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import styles from './FinaleLetter.module.css';

interface FinaleLetterProps {
  photos: MemoryPhoto[];
  showMosaic: boolean;
  reducedMotion: boolean;
  onBackToJourney: () => void;
  onBackToStart: () => void;
}

export function FinaleLetter({
  photos,
  showMosaic,
  reducedMotion,
  onBackToJourney,
  onBackToStart,
}: FinaleLetterProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !cardRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 22,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, cardRef);
    return () => ctx.revert();
  }, [reducedMotion]);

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

      <article ref={cardRef} className={styles.card}>
        <p className={styles.eyebrow}>{anniversaryContent.finale.eyebrow}</p>
        <h1 id="finale-title" tabIndex={-1} className={styles.title}>
          {anniversaryContent.finale.title}
        </h1>
        <div className={styles.rule} aria-hidden="true" />

        <div className={styles.letter}>
          <p className={styles.greeting}>{anniversaryContent.finale.greeting}</p>
          {anniversaryContent.finale.paragraphs.map((paragraph, idx) => (
            <p key={idx} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
          <div className={styles.signatureBlock}>
            <p className={styles.closing}>{anniversaryContent.finale.closing}</p>
            <p className={styles.signature}>{anniversaryContent.finale.signature}</p>
          </div>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.primaryButton} onClick={onBackToJourney}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{anniversaryContent.controls.backToJourneyLabel}</span>
          </button>
          <button type="button" className={styles.secondaryButton} onClick={onBackToStart}>
            <RotateCcw size={15} aria-hidden="true" />
            <span>{anniversaryContent.controls.backToStartLabel}</span>
          </button>
        </div>
      </article>
    </section>
  );
}
