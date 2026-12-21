import type { RefObject } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { anniversaryContent } from '../../content/anniversary';
import type { ChapterDefinition, MemoryPhoto } from '../../content/types';
import { getVisibleDateLabel } from '../../utils/photoLayout';
import styles from './FocusCaptionBar.module.css';

interface FocusCaptionBarProps {
  photo: MemoryPhoto;
  chapter: ChapterDefinition | undefined;
  currentIndex: number;
  totalCount: number;
  openButtonRef: RefObject<HTMLButtonElement | null>;
  onPrev: () => void;
  onNext: () => void;
  onOpen: (triggerEl: HTMLButtonElement | null) => void;
}

export function FocusCaptionBar({
  photo,
  chapter,
  currentIndex,
  totalCount,
  openButtonRef,
  onPrev,
  onNext,
  onOpen,
}: FocusCaptionBarProps) {
  const dateLabel = getVisibleDateLabel(photo);

  return (
    <div className={styles.wrap}>
      <div className={styles.inner}>
        <div className={styles.announcement} aria-live="polite" aria-atomic="true">
          <div className={styles.metaRow}>
            {chapter && <p className={styles.chapterLabel}>{chapter.shortLabel}</p>}
            <p className={styles.counter}>
              {anniversaryContent.controls.photoCounterLabel(currentIndex + 1, totalCount)}
            </p>
          </div>

          <p className={styles.caption}>{photo.caption}</p>
          {dateLabel && <p className={styles.dateTag}>{dateLabel}</p>}
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.navButton}
            onClick={onPrev}
            aria-label={anniversaryContent.controls.previousLabel}
          >
            <ChevronLeft size={18} aria-hidden="true" />
            <span className={styles.navLabel}>{anniversaryContent.controls.previousLabel}</span>
          </button>

          <button
            ref={openButtonRef}
            type="button"
            className={styles.openButton}
            onClick={(e) => onOpen(e.currentTarget)}
          >
            <Maximize2 size={15} aria-hidden="true" />
            <span>{anniversaryContent.controls.openPhotoLabel}</span>
          </button>

          <button
            type="button"
            className={styles.navButton}
            onClick={onNext}
            aria-label={anniversaryContent.controls.nextLabel}
          >
            <span className={styles.navLabel}>{anniversaryContent.controls.nextLabel}</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.hint}>{anniversaryContent.controls.desktopHint}</p>
      </div>
    </div>
  );
}
