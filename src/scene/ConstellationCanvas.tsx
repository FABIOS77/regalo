import { useEffect, useRef } from 'react';
import type { AppStage, ChapterFilter, MemoryPhoto } from '../content/types';
import { MemoryConstellationScene } from './MemoryConstellationScene';
import styles from './ConstellationCanvas.module.css';

interface ConstellationCanvasProps {
  photos: MemoryPhoto[];
  stage: AppStage;
  chapter: ChapterFilter;
  selectedPhotoId: string;
  reducedMotion: boolean;
  paused: boolean;
  onSelectPhoto: (photoId: string) => void;
  onOpenPhoto: (photoId: string) => void;
  onStepPhoto: (direction: 1 | -1) => void;
  onWebGLFailure: () => void;
}

export function ConstellationCanvas({
  photos,
  stage,
  chapter,
  selectedPhotoId,
  reducedMotion,
  paused,
  onSelectPhoto,
  onOpenPhoto,
  onStepPhoto,
  onWebGLFailure,
}: ConstellationCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<MemoryConstellationScene | null>(null);

  const callbacksRef = useRef({
    onSelectPhoto,
    onOpenPhoto,
    onStepPhoto,
    onWebGLFailure,
  });
  callbacksRef.current = { onSelectPhoto, onOpenPhoto, onStepPhoto, onWebGLFailure };

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return undefined;

    let instance: MemoryConstellationScene | null = null;
    try {
      instance = new MemoryConstellationScene({
        container,
        photos,
        initialStage: stage,
        initialChapter: chapter,
        initialSelectedId: selectedPhotoId,
        reducedMotion,
        onSelectPhoto: (id) => callbacksRef.current.onSelectPhoto(id),
        onOpenPhoto: (id) => callbacksRef.current.onOpenPhoto(id),
        onStepPhoto: (dir) => callbacksRef.current.onStepPhoto(dir),
        onContextLoss: () => callbacksRef.current.onWebGLFailure(),
      });
      sceneRef.current = instance;
    } catch {
      callbacksRef.current.onWebGLFailure();
      return undefined;
    }

    return () => {
      instance?.dispose();
      sceneRef.current = null;
    };
    // Scene initializes once per mount; incremental prop updates go through updateState().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  useEffect(() => {
    sceneRef.current?.updateState({
      stage,
      chapter,
      selectedId: selectedPhotoId,
      reducedMotion,
      paused,
    });
  }, [stage, chapter, selectedPhotoId, reducedMotion, paused]);

  return (
    <>
      <div ref={hostRef} className={styles.canvasHost} aria-hidden="true" />
      <div
        className={`${styles.vignette} ${stage === 'finale' ? styles.vignetteFinale : ''}`}
        aria-hidden="true"
      />
    </>
  );
}
