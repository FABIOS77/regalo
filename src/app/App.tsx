import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { TopBar } from '../components/TopBar';
import { anniversaryContent } from '../content/anniversary';
import { chapters, orderedPhotos } from '../content/photos';
import type { AppStage, ChapterFilter, ViewMode } from '../content/types';
import { useAmbientAudio } from '../features/audio/useAmbientAudio';
import { FinaleLetter } from '../features/finale/FinaleLetter';
import { IntroScreen } from '../features/intro/IntroScreen';
import { ChapterNav } from '../features/memories/ChapterNav';
import { EditorialGallery } from '../features/memories/EditorialGallery';
import { FocusCaptionBar } from '../features/memories/FocusCaptionBar';
import { PhotoModal } from '../features/memories/PhotoModal';
import { ConstellationCanvas } from '../scene/ConstellationCanvas';
import { isWebGLAvailable, prefersReducedMotion } from '../utils/webgl';
import styles from './App.module.css';

export function App() {
  const initialWebGL = useMemo(() => isWebGLAvailable(), []);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [webglAvailable, setWebglAvailable] = useState<boolean>(initialWebGL);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const [stage, setStage] = useState<AppStage>('intro');
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    initialWebGL && !prefersReducedMotion() ? 'constellation' : 'gallery',
  );
  const [activeChapter, setActiveChapter] = useState<ChapterFilter>('all');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string>(anniversaryContent.heroPhotoId);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const returnFocusElRef = useRef<HTMLElement | null>(null);
  const openPhotoButtonRef = useRef<HTMLButtonElement | null>(null);
  const memoriesHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const hasMountedRef = useRef<boolean>(false);
  const bgShellRef = useRef<HTMLDivElement | null>(null);

  const audio = useAmbientAudio(anniversaryContent.audio);

  const canUseWebGL = webglAvailable && !webglFailed;
  const effectiveViewMode: ViewMode = canUseWebGL ? viewMode : 'gallery';
  const showConstellationBackdrop = canUseWebGL && effectiveViewMode === 'constellation';

  useEffect(() => {
    document.title = anniversaryContent.siteTitle;
  }, []);

  // Keep background shell inert while PhotoModal is open so keyboard/SR stay inside dialog
  useEffect(() => {
    const shell = bgShellRef.current;
    if (!shell) return;
    if (modalOpen) {
      shell.setAttribute('inert', '');
    } else {
      shell.removeAttribute('inert');
    }
  }, [modalOpen]);

  // Transfer focus predictably when transitioning between major stages (skip initial mount)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    window.requestAnimationFrame(() => {
      if (stage === 'intro') {
        document.getElementById('intro-title')?.focus();
      } else if (stage === 'finale') {
        document.getElementById('finale-title')?.focus();
      } else {
        memoriesHeadingRef.current?.focus();
      }
    });
  }, [stage]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const countsByChapter = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const photo of orderedPhotos) {
      counts[photo.category] = (counts[photo.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredPhotos = useMemo(() => {
    if (activeChapter === 'all') return orderedPhotos;
    return orderedPhotos.filter((photo) => photo.category === activeChapter);
  }, [activeChapter]);

  const activePhotoIndex = useMemo(() => {
    const idx = filteredPhotos.findIndex((photo) => photo.id === selectedPhotoId);
    return idx >= 0 ? idx : 0;
  }, [filteredPhotos, selectedPhotoId]);

  const selectedPhoto = filteredPhotos[activePhotoIndex] ?? orderedPhotos[0];
  const selectedChapterDef = useMemo(
    () => chapters.find((c) => c.id === selectedPhoto.category),
    [selectedPhoto.category],
  );
  const heroPhoto = useMemo(
    () => orderedPhotos.find((p) => p.id === anniversaryContent.heroPhotoId) ?? orderedPhotos[0],
    [],
  );

  const stepPhoto = useCallback(
    (direction: 1 | -1) => {
      if (filteredPhotos.length === 0) return;
      const nextIndex = (activePhotoIndex + direction + filteredPhotos.length) % filteredPhotos.length;
      setSelectedPhotoId(filteredPhotos[nextIndex].id);
    },
    [activePhotoIndex, filteredPhotos],
  );

  const handleSelectPhotoInChapter = useCallback(
    (photoId: string) => {
      if (filteredPhotos.some((p) => p.id === photoId)) {
        setSelectedPhotoId(photoId);
      }
    },
    [filteredPhotos],
  );

  const handleSelectChapter = useCallback((chapter: ChapterFilter) => {
    setActiveChapter(chapter);
    setStage('memories');
    const nextList =
      chapter === 'all' ? orderedPhotos : orderedPhotos.filter((p) => p.category === chapter);
    if (nextList.length > 0) {
      setSelectedPhotoId((prev) => (nextList.some((p) => p.id === prev) ? prev : nextList[0].id));
    }
  }, []);

  const handleOpenPhoto = useCallback(
    (photoId: string, triggerEl: HTMLElement | null = null) => {
      if (!filteredPhotos.some((p) => p.id === photoId) && activeChapter !== 'all') {
        return;
      }
      returnFocusElRef.current = triggerEl ?? openPhotoButtonRef.current;
      setSelectedPhotoId(photoId);
      setModalOpen(true);
    },
    [activeChapter, filteredPhotos],
  );

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    window.requestAnimationFrame(() => {
      const target = returnFocusElRef.current ?? openPhotoButtonRef.current;
      target?.focus();
    });
  }, []);

  const handleWebGLFailure = useCallback(() => {
    setWebglFailed(true);
    setWebglAvailable(false);
    setViewMode('gallery');
  }, []);

  const handleEnterSilent = useCallback(() => {
    setStage('memories');
  }, []);

  const handleEnterWithMusic = useCallback(() => {
    setStage('memories');
    void audio.play();
  }, [audio]);

  const handleOpenFinale = useCallback(() => {
    setModalOpen(false);
    setStage('finale');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const handleBackToJourney = useCallback(() => {
    setStage('memories');
  }, []);

  const handleBackToStart = useCallback(() => {
    setModalOpen(false);
    setStage('intro');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  // Keyboard shortcuts for navigating the active collection outside the modal
  useEffect(() => {
    if (stage !== 'memories' || modalOpen) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (effectiveViewMode === 'constellation') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepPhoto(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepPhoto(-1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [effectiveViewMode, modalOpen, stage, stepPhoto]);

  const errorFallback = (
    <div className={styles.fallbackBox} role="alert">
      <h1 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
        {anniversaryContent.siteTitle}
      </h1>
      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
        Ocurrió un inconveniente al mostrar la experiencia. Recarga la página para volver a intentarlo.
      </p>
      <button
        type="button"
        className={styles.reloadButton}
        onClick={() => window.location.reload()}
      >
        Recargar página
      </button>
    </div>
  );

  return (
    <ErrorBoundary fallback={errorFallback}>
      <div className={styles.app}>
        <div ref={bgShellRef}>
          <a href="#main-content" className="skip-link">
            {anniversaryContent.navigation.skipToContentLabel}
          </a>

          {showConstellationBackdrop && (
            <ErrorBoundary fallback={null} onError={handleWebGLFailure}>
              <ConstellationCanvas
                photos={orderedPhotos}
                stage={stage}
                chapter={activeChapter}
                selectedPhotoId={selectedPhoto.id}
                reducedMotion={reducedMotion}
                paused={modalOpen}
                onSelectPhoto={handleSelectPhotoInChapter}
                onOpenPhoto={(id) => handleOpenPhoto(id, null)}
                onStepPhoto={stepPhoto}
                onWebGLFailure={handleWebGLFailure}
              />
            </ErrorBoundary>
          )}

          <TopBar
            viewMode={effectiveViewMode}
            webglAvailable={canUseWebGL}
            showViewToggle={stage === 'memories'}
            audio={audio}
            onChangeView={setViewMode}
            onGoIntro={handleBackToStart}
          />

          <main id="main-content" tabIndex={-1}>
            {stage === 'intro' && (
              <IntroScreen
                heroPhoto={heroPhoto}
                audioAvailable={audio.available}
                reducedMotion={reducedMotion}
                onEnterSilent={handleEnterSilent}
                onEnterWithMusic={handleEnterWithMusic}
              />
            )}

            {stage === 'memories' && (
              <>
                <h1 ref={memoriesHeadingRef} tabIndex={-1} className="sr-only">
                  {anniversaryContent.siteTitle}
                </h1>

                <div
                  className={`${styles.chapterDock} ${effectiveViewMode === 'constellation' ? styles.chapterDockFixed : ''}`}
                >
                  <ChapterNav
                    chapters={chapters}
                    countsByChapter={countsByChapter}
                    totalCount={orderedPhotos.length}
                    activeChapter={activeChapter}
                    onSelectChapter={handleSelectChapter}
                    onOpenFinale={handleOpenFinale}
                  />
                </div>

                {effectiveViewMode === 'constellation' ? (
                  <FocusCaptionBar
                    photo={selectedPhoto}
                    chapter={selectedChapterDef}
                    currentIndex={activePhotoIndex}
                    totalCount={filteredPhotos.length}
                    openButtonRef={openPhotoButtonRef}
                    onPrev={() => stepPhoto(-1)}
                    onNext={() => stepPhoto(1)}
                    onOpen={(btn) => handleOpenPhoto(selectedPhoto.id, btn)}
                  />
                ) : (
                  <div className={styles.galleryLead}>
                    <EditorialGallery
                      chapters={chapters}
                      photos={orderedPhotos}
                      activeChapter={activeChapter}
                      selectedPhotoId={selectedPhoto.id}
                      showWebGLFallbackNotice={!canUseWebGL}
                      onOpenPhoto={handleOpenPhoto}
                      onOpenFinale={handleOpenFinale}
                    />
                  </div>
                )}
              </>
            )}

            {stage === 'finale' && (
              <FinaleLetter
                photos={orderedPhotos}
                showMosaic={!showConstellationBackdrop}
                reducedMotion={reducedMotion}
                onBackToJourney={handleBackToJourney}
                onBackToStart={handleBackToStart}
              />
            )}
          </main>
        </div>

        {modalOpen && (
          <PhotoModal
            photo={selectedPhoto}
            chapter={selectedChapterDef}
            currentIndex={activePhotoIndex}
            totalCount={filteredPhotos.length}
            onClose={handleCloseModal}
            onPrev={() => stepPhoto(-1)}
            onNext={() => stepPhoto(1)}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
