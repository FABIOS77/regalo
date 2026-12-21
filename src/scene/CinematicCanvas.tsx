import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import type { MemoryPhoto } from '../content/types';
import { CinematicFilmScene } from './CinematicFilmScene';
import styles from './CinematicCanvas.module.css';

export interface CinematicCanvasHandle {
  setTime: (timeSec: number) => void;
}

interface CinematicCanvasProps {
  photos: MemoryPhoto[];
  initialTimeSec: number;
  reducedMotion: boolean;
  onHeroReady: () => void;
  onWebGLFailure: () => void;
}

export const CinematicCanvas = forwardRef<CinematicCanvasHandle, CinematicCanvasProps>(
  function CinematicCanvas(
    { photos, initialTimeSec, reducedMotion, onHeroReady, onWebGLFailure },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const sceneRef = useRef<CinematicFilmScene | null>(null);
    const callbacksRef = useRef({ onHeroReady, onWebGLFailure });
    callbacksRef.current = { onHeroReady, onWebGLFailure };

    useImperativeHandle(ref, () => ({
      setTime(timeSec: number) {
        sceneRef.current?.setTime(timeSec);
      },
    }));

    useEffect(() => {
      const container = hostRef.current;
      if (!container) return undefined;

      let instance: CinematicFilmScene | null = null;
      try {
        instance = new CinematicFilmScene({
          container,
          photos,
          initialTimeSec,
          reducedMotion,
          onHeroReady: () => callbacksRef.current.onHeroReady(),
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
      // Mount once for the film session; time updates go imperatively via ref.setTime(t).
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [photos]);

    useEffect(() => {
      sceneRef.current?.setReducedMotion(reducedMotion);
    }, [reducedMotion]);

    return (
      <>
        <div ref={hostRef} className={styles.canvasHost} aria-hidden="true" />
        <div className={styles.vignette} aria-hidden="true" />
      </>
    );
  },
);
