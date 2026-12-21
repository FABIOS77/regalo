import { useState } from 'react';
import { Heart } from 'lucide-react';
import { anniversaryContent } from '../../content/anniversary';
import type { ChapterDefinition, ChapterFilter, MemoryPhoto } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import { getVisibleDateLabel } from '../../utils/photoLayout';
import styles from './EditorialGallery.module.css';

interface EditorialGalleryProps {
  chapters: ChapterDefinition[];
  photos: MemoryPhoto[];
  activeChapter: ChapterFilter;
  selectedPhotoId: string;
  showWebGLFallbackNotice: boolean;
  onOpenPhoto: (photoId: string, triggerEl: HTMLButtonElement | null) => void;
  onOpenFinale: () => void;
}

interface GalleryCardProps {
  photo: MemoryPhoto;
  selected: boolean;
  onOpenPhoto: (photoId: string, triggerEl: HTMLButtonElement | null) => void;
}

function GalleryCard({ photo, selected, onOpenPhoto }: GalleryCardProps) {
  const [failed, setFailed] = useState(false);
  const dateLabel = getVisibleDateLabel(photo);
  const isPortrait = photo.height > photo.width;

  return (
    <li>
      <button
        type="button"
        className={`${styles.cardButton} ${selected ? styles.cardSelected : ''}`}
        onClick={(e) => onOpenPhoto(photo.id, e.currentTarget)}
      >
        <div className={`${styles.mediaBox} ${isPortrait ? styles.mediaPortrait : ''}`}>
          {failed ? (
            <span className={styles.imageError}>{anniversaryContent.controls.imageErrorLabel}</span>
          ) : (
            <img
              className={`${styles.image} ${photo.lowResolution ? styles.imageNativeCap : ''}`}
              src={resolveAssetUrl(photo.thumbnail)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              onError={() => setFailed(true)}
            />
          )}
        </div>
        <div className={styles.meta}>
          <p className={styles.caption}>
            {photo.caption}
            <span className="sr-only"> — {anniversaryContent.controls.openPhotoLabel}</span>
          </p>
          {dateLabel && <p className={styles.dateTag}>{dateLabel}</p>}
        </div>
      </button>
    </li>
  );
}

export function EditorialGallery({
  chapters,
  photos,
  activeChapter,
  selectedPhotoId,
  showWebGLFallbackNotice,
  onOpenPhoto,
  onOpenFinale,
}: EditorialGalleryProps) {
  const visibleChapters =
    activeChapter === 'all' ? chapters : chapters.filter((c) => c.id === activeChapter);

  return (
    <section className={styles.section} aria-label="Galería de recuerdos">
      {showWebGLFallbackNotice && (
        <p className={styles.fallbackNotice} role="status">
          {anniversaryContent.controls.webglFallbackNotice}
        </p>
      )}

      {visibleChapters.map((chapter) => {
        const chapterPhotos = photos.filter((p) => p.category === chapter.id);
        if (chapterPhotos.length === 0) return null;

        return (
          <div key={chapter.id} className={styles.chapterBlock}>
            <div className={styles.chapterHeader}>
              <h2 className={styles.chapterTitle}>{chapter.title}</h2>
              <p className={styles.chapterEpigraph}>{chapter.epigraph}</p>
            </div>

            <ul className={styles.grid}>
              {chapterPhotos.map((photo) => (
                <GalleryCard
                  key={photo.id}
                  photo={photo}
                  selected={photo.id === selectedPhotoId}
                  onOpenPhoto={onOpenPhoto}
                />
              ))}
            </ul>
          </div>
        );
      })}

      <div className={styles.finaleRow}>
        <button type="button" className={styles.finaleCta} onClick={onOpenFinale}>
          <Heart size={16} aria-hidden="true" />
          <span>{anniversaryContent.navigation.finaleTabLabel}</span>
        </button>
      </div>
    </section>
  );
}
