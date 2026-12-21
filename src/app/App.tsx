import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { TopBar } from '../components/TopBar';
import { anniversaryContent } from '../content/anniversary';
import { chapters, orderedPhotos, photosById } from '../content/photos';
import { getAdjacentBeatStart, getBeatAtTime, storyContent } from '../content/story';
import type {
  AppMode,
  ChapterFilter,
  FilmState,
  StorySceneBeat,
  StorySceneDefinition,
} from '../content/types';
import { useAmbientAudio } from '../features/audio/useAmbientAudio';
import { FallbackFilm2D } from '../features/film/FallbackFilm2D';
import { FilmHud } from '../features/film/FilmHud';
import { FilmOverlay } from '../features/film/FilmOverlay';
import { FilmTimelineController } from '../features/film/filmTimeline';
import { FinaleLetter } from '../features/finale/FinaleLetter';
import { ChapterNav } from '../features/memories/ChapterNav';
import { EditorialGallery } from '../features/memories/EditorialGallery';
import { PhotoModal } from '../features/memories/PhotoModal';
import { CinematicCanvas, type CinematicCanvasHandle } from '../scene/CinematicCanvas';
import { isWebGLAvailable, prefersReducedMotion } from '../utils/webgl';
import styles from './App.module.css';

interface TimelineSnapshot {
  displayTimeSec: number;
  scene: StorySceneDefinition;
  beat: StorySceneBeat | null;
  showLetterCard: boolean;
}

export function App() {
  const initialWebGL = useMemo(() => isWebGLAvailable(), []);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const [appMode, setAppMode] = useState<AppMode>('film');
  const [filmState, setFilmState] = useState<FilmState>('loading');
  const [activeChapter, setActiveChapter] = useState<ChapterFilter>('all');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string>(anniversaryContent.heroPhotoId);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  // Coarse React snapshot storing exact scene/beat from raw floating-point `t` (zero 0.5s rounding drift)
  const [timelineSnap, setTimelineSnap] = useState<TimelineSnapshot>(() => ({
    displayTimeSec: 0,
    scene: storyContent.scenes[0],
    beat: null,
    showLetterCard: false,
  }));

  const canvasRef = useRef<CinematicCanvasHandle | null>(null);
  const controllerRef = useRef<FilmTimelineController | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const pauseButtonRef = useRef<HTMLButtonElement | null>(null);
  const skipButtonRef = useRef<HTMLButtonElement | null>(null);
  const exploreHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const returnFocusElRef = useRef<HTMLElement | null>(null);
  const bgShellRef = useRef<HTMLDivElement | null>(null);

  const userPausedRef = useRef(false);
  const hiddenPausedRef = useRef(typeof document !== 'undefined' && document.hidden);
  const filmStateRef = useRef<FilmState>('loading');
  filmStateRef.current = filmState;
  const appModeRef = useRef<AppMode>('film');
  appModeRef.current = appMode;

  const audio = useAmbientAudio(anniversaryContent.audio);
  const audioRef = useRef(audio);
  audioRef.current = audio;
  const use3D = initialWebGL && !webglFailed && !reducedMotion;

  useEffect(() => {
    document.title = anniversaryContent.siteTitle;
  }, []);

  // Watch live OS reduced-motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Keep background shell inert when PhotoModal is open
  useEffect(() => {
    const shell = bgShellRef.current;
    if (!shell) return;
    if (modalOpen) {
      shell.setAttribute('inert', '');
    } else {
      shell.removeAttribute('inert');
    }
  }, [modalOpen]);

  const syncVisualsAtTime = useCallback((t: number) => {
    canvasRef.current?.setTime(t);
    if (progressFillRef.current) {
      const ratio = Math.max(0, Math.min(1, t / storyContent.totalDurationSec));
      progressFillRef.current.style.transform = `scaleX(${ratio})`;
    }
  }, []);

  // Re-sync 3D canvas & progress bar immediately after returning from Explore or toggling 3D/2D
  useLayoutEffect(() => {
    if (appMode !== 'film') return;
    const currentT = controllerRef.current?.getTime() ?? 0;
    syncVisualsAtTime(currentT);
  }, [appMode, use3D, filmState, syncVisualsAtTime]);

  const applyTimeToViews = useCallback(
    (t: number) => {
      syncVisualsAtTime(t);

      const { scene, beat } = getBeatAtTime(t);
      const showLetterCard = t >= storyContent.letterRevealSec;
      const displayTimeSec = Math.floor(t);

      setTimelineSnap((prev) => {
        if (
          prev.scene.id === scene.id &&
          prev.beat?.photoId === beat?.photoId &&
          prev.showLetterCard === showLetterCard &&
          prev.displayTimeSec === displayTimeSec
        ) {
          return prev;
        }
        return { displayTimeSec, scene, beat, showLetterCard };
      });

      if (!userPausedRef.current && !hiddenPausedRef.current && appModeRef.current === 'film') {
        if (t >= storyContent.completedSec && filmStateRef.current !== 'completed') {
          const activeEl = document.activeElement;
          const focusedUnmountingHud =
            activeEl === pauseButtonRef.current || activeEl === skipButtonRef.current;
          setFilmState('completed');
          if (focusedUnmountingHud) {
            window.requestAnimationFrame(() => {
              document.getElementById('finale-title')?.focus();
            });
          }
        } else if (
          t >= storyContent.endingStartSec &&
          t < storyContent.completedSec &&
          filmStateRef.current === 'playing'
        ) {
          setFilmState('ending');
        }
      }
    },
    [syncVisualsAtTime],
  );

  const beginPlayback = useCallback(() => {
    if (appModeRef.current !== 'film') return;
    if (filmStateRef.current !== 'loading') return;
    if (userPausedRef.current) {
      setFilmState('paused');
      return;
    }
    setFilmState('playing');
    if (document.hidden || hiddenPausedRef.current) {
      hiddenPausedRef.current = true;
      return;
    }
    controllerRef.current?.play();
    void audioRef.current.attemptAutoplay();
  }, []);

  // Create single master GSAP timeline controller once per mount
  useEffect(() => {
    const controller = new FilmTimelineController(storyContent.totalDurationSec, {
      onTick: applyTimeToViews,
      onComplete: () => {
        setFilmState('completed');
      },
    });
    controllerRef.current = controller;
    applyTimeToViews(0);

    const fallbackStart = window.setTimeout(() => {
      beginPlayback();
    }, 1800);

    return () => {
      window.clearTimeout(fallbackStart);
      controller.dispose();
      controllerRef.current = null;
    };
  }, [applyTimeToViews, beginPlayback]);

  // When running 2D fallback (no WebGL or reduced motion), begin quickly without waiting for 3D textures
  useEffect(() => {
    if (!use3D && filmState === 'loading') {
      const id = window.setTimeout(() => {
        beginPlayback();
      }, 150);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [beginPlayback, filmState, use3D]);

  // Pause when browser tab is hidden; resume when returning only if not manually paused
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        hiddenPausedRef.current = true;
        controllerRef.current?.pause();
      } else {
        hiddenPausedRef.current = false;
        if (
          appModeRef.current === 'film' &&
          !userPausedRef.current &&
          (filmStateRef.current === 'playing' || filmStateRef.current === 'ending')
        ) {
          controllerRef.current?.play();
          void audioRef.current.attemptAutoplay();
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const handleHeroReady = useCallback(() => {
    beginPlayback();
  }, [beginPlayback]);

  const handleWebGLFailure = useCallback(() => {
    setWebglFailed(true);
    beginPlayback();
  }, [beginPlayback]);

  const handleTogglePlay = useCallback(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    if (filmStateRef.current === 'loading') {
      userPausedRef.current = true;
      setFilmState('paused');
      controller.pause();
    } else if (filmStateRef.current === 'paused') {
      userPausedRef.current = false;
      const t = controller.getTime();
      setFilmState(
        t >= storyContent.completedSec
          ? 'completed'
          : t >= storyContent.endingStartSec
            ? 'ending'
            : 'playing',
      );
      if (t < storyContent.completedSec) {
        controller.play();
      }
    } else if (filmStateRef.current === 'playing' || filmStateRef.current === 'ending') {
      userPausedRef.current = true;
      setFilmState('paused');
      controller.pause();
    }
  }, []);

  const handleSeek = useCallback((timeSec: number) => {
    const controller = controllerRef.current;
    if (!controller) return;
    const clamped = Math.max(0, Math.min(storyContent.totalDurationSec, timeSec));
    controller.seek(clamped, true);

    if (clamped >= storyContent.completedSec) {
      userPausedRef.current = false;
      controller.pause();
      setFilmState('completed');
    } else if (clamped >= storyContent.endingStartSec) {
      setFilmState(userPausedRef.current ? 'paused' : 'ending');
      if (!userPausedRef.current) controller.play();
    } else {
      setFilmState(userPausedRef.current ? 'paused' : 'playing');
      if (!userPausedRef.current) controller.play();
    }
  }, []);

  const handleSkipToEnding = useCallback(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    userPausedRef.current = false;
    controller.pause();
    controller.seek(storyContent.totalDurationSec, true);
    setFilmState('completed');
    window.requestAnimationFrame(() => {
      document.getElementById('finale-title')?.focus();
    });
  }, []);

  const handlePrevBeat = useCallback(() => {
    const curr = controllerRef.current?.getTime() ?? 0;
    handleSeek(getAdjacentBeatStart(curr, -1));
  }, [handleSeek]);

  const handleNextBeat = useCallback(() => {
    const curr = controllerRef.current?.getTime() ?? 0;
    handleSeek(getAdjacentBeatStart(curr, 1));
  }, [handleSeek]);

  const handleReplay = useCallback(() => {
    setModalOpen(false);
    setAppMode('film');
    userPausedRef.current = false;
    setFilmState('playing');
    controllerRef.current?.restart(true);
    void audioRef.current.restart();
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => {
      pauseButtonRef.current?.focus();
    });
  }, []);

  const handleExplore = useCallback(() => {
    userPausedRef.current = true;
    controllerRef.current?.pause();
    setAppMode('explore');
    setActiveChapter('all');
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => {
      exploreHeadingRef.current?.focus();
    });
  }, []);

  const handleBackToFilm = useCallback(() => {
    setModalOpen(false);
    setAppMode('film');
    const t = controllerRef.current?.getTime() ?? 0;
    if (t >= storyContent.completedSec) {
      setFilmState('completed');
      window.requestAnimationFrame(() => {
        document.getElementById('finale-title')?.focus();
      });
    } else {
      userPausedRef.current = false;
      setFilmState(t >= storyContent.endingStartSec ? 'ending' : 'playing');
      controllerRef.current?.play();
      window.requestAnimationFrame(() => {
        pauseButtonRef.current?.focus();
      });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Film keyboard shortcuts (Space: pause/play when not on a button/link; M: music; Arrows: scene step)
  useEffect(() => {
    if (appMode !== 'film' || modalOpen) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (e.key === ' ') {
        if (['BUTTON', 'A'].includes(tag)) return;
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key.toLowerCase() === 'm' && audioRef.current.available) {
        e.preventDefault();
        if (!audioRef.current.isPlaying) {
          void audioRef.current.play();
        } else {
          audioRef.current.toggleMute();
        }
      } else if (e.key === 'ArrowRight' && filmStateRef.current !== 'completed') {
        e.preventDefault();
        handleNextBeat();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevBeat();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appMode, handleNextBeat, handlePrevBeat, handleTogglePlay, modalOpen]);

  const activeFilmPhoto = timelineSnap.beat ? photosById[timelineSnap.beat.photoId] ?? null : null;

  // Derived explore gallery data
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
    const idx = filteredPhotos.findIndex((p) => p.id === selectedPhotoId);
    return idx >= 0 ? idx : 0;
  }, [filteredPhotos, selectedPhotoId]);

  const selectedPhoto = filteredPhotos[activePhotoIndex] ?? orderedPhotos[0];
  const selectedChapterDef = useMemo(
    () => chapters.find((c) => c.id === selectedPhoto.category),
    [selectedPhoto.category],
  );

  const stepPhoto = useCallback(
    (direction: 1 | -1) => {
      if (filteredPhotos.length === 0) return;
      const nextIdx = (activePhotoIndex + direction + filteredPhotos.length) % filteredPhotos.length;
      setSelectedPhotoId(filteredPhotos[nextIdx].id);
    },
    [activePhotoIndex, filteredPhotos],
  );

  const handleOpenPhoto = useCallback(
    (photoId: string, triggerEl: HTMLElement | null = null) => {
      returnFocusElRef.current = triggerEl;
      setSelectedPhotoId(photoId);
      setModalOpen(true);
    },
    [],
  );

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    window.requestAnimationFrame(() => {
      returnFocusElRef.current?.focus();
    });
  }, []);

  const handleOpenFinaleFromExplore = useCallback(() => {
    setModalOpen(false);
    setAppMode('film');
    userPausedRef.current = false;
    controllerRef.current?.pause();
    controllerRef.current?.seek(storyContent.totalDurationSec, true);
    setFilmState('completed');
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => {
      document.getElementById('finale-title')?.focus();
    });
  }, []);

  const errorFallback = (
    <div className={styles.fallbackBox} role="alert">
      <h1 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
        {storyContent.filmTitle}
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

          {appMode === 'film' ? (
            <>
              {use3D && (
                <ErrorBoundary fallback={null} onError={handleWebGLFailure}>
                  <CinematicCanvas
                    ref={canvasRef}
                    photos={orderedPhotos}
                    initialTimeSec={controllerRef.current?.getTime() ?? timelineSnap.displayTimeSec}
                    reducedMotion={reducedMotion}
                    onHeroReady={handleHeroReady}
                    onWebGLFailure={handleWebGLFailure}
                  />
                </ErrorBoundary>
              )}

              <FilmHud
                filmState={filmState}
                scene={timelineSnap.scene}
                displayTimeSec={timelineSnap.displayTimeSec}
                audio={audio}
                progressFillRef={progressFillRef}
                pauseButtonRef={pauseButtonRef}
                skipButtonRef={skipButtonRef}
                onTogglePlay={handleTogglePlay}
                onSkipToEnding={handleSkipToEnding}
                onSeek={handleSeek}
                onPrevBeat={handlePrevBeat}
                onNextBeat={handleNextBeat}
              />

              <main id="main-content" tabIndex={-1}>
                {filmState !== 'ending' && filmState !== 'completed' && (
                  <h1 className="sr-only">{storyContent.filmTitle}</h1>
                )}

                {!use3D && <FallbackFilm2D scene={timelineSnap.scene} photo={activeFilmPhoto} />}

                <FilmOverlay
                  filmState={filmState}
                  scene={timelineSnap.scene}
                  beat={timelineSnap.beat}
                  photo={activeFilmPhoto}
                  reducedMotion={reducedMotion}
                  is3DMode={use3D}
                />

                {(filmState === 'ending' ||
                  filmState === 'completed' ||
                  timelineSnap.scene.id === 'la-historia-continua') && (
                  <FinaleLetter
                    photos={orderedPhotos}
                    showMosaic={!use3D && timelineSnap.showLetterCard}
                    showLetterCard={timelineSnap.showLetterCard || filmState === 'completed'}
                    showActions={filmState === 'completed'}
                    onReplay={handleReplay}
                    onExplore={handleExplore}
                  />
                )}
              </main>
            </>
          ) : (
            <>
              <TopBar
                audio={audio}
                onBackToFilm={handleBackToFilm}
                shortTitle={anniversaryContent.shortTitle}
                fullTitle={anniversaryContent.fullTitle}
              />
              <main id="main-content" tabIndex={-1}>
                <h1 ref={exploreHeadingRef} tabIndex={-1} className="sr-only">
                  {storyContent.filmTitle} — Galería
                </h1>

                <div className={styles.chapterDock}>
                  <ChapterNav
                    chapters={chapters}
                    countsByChapter={countsByChapter}
                    totalCount={orderedPhotos.length}
                    activeChapter={activeChapter}
                    onSelectChapter={setActiveChapter}
                    onOpenFinale={handleOpenFinaleFromExplore}
                  />
                </div>

                <div className={styles.galleryLead}>
                  <EditorialGallery
                    chapters={chapters}
                    photos={orderedPhotos}
                    activeChapter={activeChapter}
                    selectedPhotoId={selectedPhoto.id}
                    showWebGLFallbackNotice={!use3D}
                    onOpenPhoto={handleOpenPhoto}
                    onOpenFinale={handleOpenFinaleFromExplore}
                  />
                </div>
              </main>
            </>
          )}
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
