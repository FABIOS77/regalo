import { Heart } from 'lucide-react';
import { anniversaryContent } from '../../content/anniversary';
import type { ChapterDefinition, ChapterFilter } from '../../content/types';
import styles from './ChapterNav.module.css';

interface ChapterNavProps {
  chapters: ChapterDefinition[];
  countsByChapter: Record<string, number>;
  totalCount: number;
  activeChapter: ChapterFilter;
  onSelectChapter: (chapter: ChapterFilter) => void;
  onOpenFinale: () => void;
}

export function ChapterNav({
  chapters,
  countsByChapter,
  totalCount,
  activeChapter,
  onSelectChapter,
  onOpenFinale,
}: ChapterNavProps) {
  return (
    <nav className={styles.nav} aria-label="Capítulos de recuerdos">
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={`${styles.pill} ${activeChapter === 'all' ? styles.pillActive : ''}`}
            onClick={() => onSelectChapter('all')}
            aria-pressed={activeChapter === 'all'}
          >
            <span>{anniversaryContent.navigation.allLabel}</span>
            <span className={styles.count}>{totalCount}</span>
          </button>
        </li>

        {chapters.map((chapter) => {
          const active = activeChapter === chapter.id;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                className={`${styles.pill} ${active ? styles.pillActive : ''}`}
                onClick={() => onSelectChapter(chapter.id)}
                aria-pressed={active}
              >
                <span>{chapter.shortLabel}</span>
                <span className={styles.count}>{countsByChapter[chapter.id] ?? 0}</span>
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            className={`${styles.pill} ${styles.finalePill}`}
            onClick={onOpenFinale}
          >
            <Heart size={14} aria-hidden="true" />
            <span>{anniversaryContent.navigation.finaleTabLabel}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
