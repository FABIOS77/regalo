import { useEffect, useState } from 'react';
import { anniversaryContent } from '../../content/anniversary';
import { orderedPhotos } from '../../content/photos';
import type { MemoryPhoto, StorySceneDefinition } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import styles from './FallbackFilm2D.module.css';

interface FallbackFilm2DProps {
  scene: StorySceneDefinition;
  photo: MemoryPhoto | null;
}

/**
 * Full 2D HTML/SVG adaptation of the commemorative short film.
 * Driven by the exact same dynamic timeline as WebGL, loads full-resolution assets,
 * frames photographs strictly inside the upper-center safe zone (12%-60% on portrait mobile),
 * and renders a gentle CSS starfield that settles statically under `prefers-reduced-motion`.
 */
export function FallbackFilm2D({ scene, photo }: FallbackFilm2DProps) {
  const [failedId, setFailedId] = useState<string | null>(null);

  // Preload the next full-resolution photo so transitions stay crisp in 2D mode
  useEffect(() => {
    if (!photo) return;
    const idx = orderedPhotos.findIndex((p) => p.id === photo.id);
    const nextPhoto = idx >= 0 ? orderedPhotos[idx + 1] : null;
    if (!nextPhoto) return;
    const img = new Image();
    img.src = resolveAssetUrl(nextPhoto.src);
  }, [photo]);

  if (scene.order === 1 || scene.order === 7) {
    return (
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.starfield} aria-hidden="true" />
        <div className={styles.starfieldWarm} aria-hidden="true" />
        <div className={styles.numeralWrap}>
          <svg
            className={styles.numeralSvg}
            viewBox="0 0 420 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <ellipse
              cx="210"
              cy="120"
              rx="186"
              ry="96"
              stroke="#c9a96e"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <ellipse
              cx="210"
              cy="120"
              rx="154"
              ry="78"
              stroke="#e4d1ac"
              strokeOpacity="0.16"
              strokeWidth="0.75"
              strokeDasharray="3 7"
            />
            <text
              x="210"
              y="162"
              textAnchor="middle"
              fill="#e4d1ac"
              fillOpacity="0.92"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '154px',
                fontWeight: 500,
                fontVariantNumeric: 'lining-nums',
              }}
            >
              35
            </text>
          </svg>
        </div>
      </div>
    );
  }

  const isWater = scene.id === 'junto-al-agua';
  const hasError = photo && failedId === photo.id;

  return (
    <div className={`${styles.stage} ${styles.stagePhoto} ${isWater ? styles.sceneWater : ''}`}>
      <div className={styles.starfield} aria-hidden="true" />
      <div className={styles.starfieldWarm} aria-hidden="true" />
      {photo && (
        <figure
          key={photo.id}
          className={`${styles.photoFrame} ${photo.lowResolution ? styles.photoFrameCompact : ''}`}
        >
          {hasError ? (
            <p className={styles.imageFallback}>{anniversaryContent.controls.imageErrorLabel}</p>
          ) : (
            <img
              className={`${styles.photo} ${photo.lowResolution ? styles.photoCompact : ''}`}
              src={resolveAssetUrl(photo.src)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              decoding="async"
              onError={() => setFailedId(photo.id)}
            />
          )}
        </figure>
      )}
    </div>
  );
}
