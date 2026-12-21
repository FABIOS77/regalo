import { useState } from 'react';
import { anniversaryContent } from '../../content/anniversary';
import type { MemoryPhoto, StorySceneDefinition } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import styles from './FallbackFilm2D.module.css';

interface FallbackFilm2DProps {
  scene: StorySceneDefinition;
  photo: MemoryPhoto | null;
}

/**
 * Full 2D HTML/SVG adaptation of the H08 short film.
 * Used gracefully when WebGL is unavailable, context is lost, or `prefers-reduced-motion` is enabled.
 */
export function FallbackFilm2D({ scene, photo }: FallbackFilm2DProps) {
  const [failedId, setFailedId] = useState<string | null>(null);

  if (scene.order === 1 || scene.order === 7) {
    return (
      <div className={styles.stage} aria-hidden="true">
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
    <div className={`${styles.stage} ${isWater ? styles.sceneWater : ''}`}>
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
