import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { anniversaryContent } from '../../content/anniversary';
import type { ChapterDefinition, MemoryPhoto } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import { getVisibleDateLabel } from '../../utils/photoLayout';
import styles from './PhotoModal.module.css';

interface PhotoModalProps {
  photo: MemoryPhoto;
  chapter: ChapterDefinition | undefined;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PhotoModal({
  photo,
  chapter,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
}: PhotoModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const handlersRef = useRef({ onClose, onPrev, onNext });
  handlersRef.current = { onClose, onPrev, onNext };
  const [failedId, setFailedId] = useState<string | null>(null);

  const dateLabel = getVisibleDateLabel(photo);
  const hasError = failedId === photo.id;
  const counterText = anniversaryContent.controls.photoCounterLabel(currentIndex + 1, totalCount);

  // Mount-only focus placement, scroll lock, and keyboard trap so Next/Prev never yank focus away
  useEffect(() => {
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handlersRef.current.onClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlersRef.current.onPrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handlersRef.current.onNext();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const inside = active !== null && dialogRef.current.contains(active);

        if (!inside) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-photo-caption"
      >
        <div
          className={styles.stage}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className={`${styles.imageMat} ${photo.lowResolution ? styles.imageMatCompact : ''}`}>
            {hasError ? (
              <p className={styles.imageError}>{anniversaryContent.controls.imageErrorLabel}</p>
            ) : (
              <img
                key={photo.id}
                className={`${styles.image} ${photo.lowResolution ? styles.imageCompact : ''}`}
                src={resolveAssetUrl(photo.src)}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                decoding="async"
                onError={() => setFailedId(photo.id)}
              />
            )}
          </div>
        </div>

        <aside className={styles.sidebar}>
          <div className={styles.topRow}>
            <p className={styles.eyebrow}>{chapter ? chapter.shortLabel : 'Recuerdo'}</p>
            <button
              ref={closeButtonRef}
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              aria-label={anniversaryContent.controls.closeModalLabel}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={styles.copyBlock} aria-live="polite" aria-atomic="true">
            {chapter && <p className={styles.chapterTitle}>{chapter.title}</p>}
            <h2 id="modal-photo-caption" className={styles.caption}>
              {photo.caption}
            </h2>
            {dateLabel && <p className={styles.dateTag}>{dateLabel}</p>}
            <span className="sr-only">Fotografía {counterText}</span>
          </div>

          <div className={styles.footer}>
            <p className={styles.counter}>{counterText}</p>
            <div className={styles.navRow}>
              <button
                type="button"
                className={styles.navButton}
                onClick={onPrev}
                aria-label={anniversaryContent.controls.previousLabel}
              >
                <ChevronLeft size={17} aria-hidden="true" />
                <span>{anniversaryContent.controls.previousLabel}</span>
              </button>
              <button
                type="button"
                className={styles.navButton}
                onClick={onNext}
                aria-label={anniversaryContent.controls.nextLabel}
              >
                <span>{anniversaryContent.controls.nextLabel}</span>
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
