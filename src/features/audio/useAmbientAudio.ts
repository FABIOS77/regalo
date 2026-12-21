import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AudioConfig } from '../../content/types';
import { isLocalAudioAvailable, resolveAssetUrl } from '../../utils/assets';

export interface AmbientAudioState {
  available: boolean;
  configured: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  autoplayBlocked: boolean;
  statusMessage: string;
  play: () => Promise<boolean>;
  pause: () => void;
  restart: () => Promise<void>;
  attemptAutoplay: () => Promise<void>;
  togglePlay: () => Promise<void>;
  toggleMute: () => void;
}

const FADE_IN_MS = 1500;
const RESTART_FADE_IN_MS = 700;
const FADE_OUT_MS = 800;
const UNMUTE_FADE_MS = 650;

/**
 * Resolves the active local audio file from `public/audio/` detected at build time.
 * Prefers `config.src` (e.g. `audio/fondo.mp3`), and falls back to the first local audio
 * file detected in `public/audio/` if the user placed an alternate filename.
 */
function resolveLocalAudioPath(config: AudioConfig): string | null {
  if (config.enabled === false) return null;
  if (config.enabled === true) return config.src;
  if (isLocalAudioAvailable(config.src)) return config.src;
  const fallbackFile = __LOCAL_AUDIO_FILES__[0];
  return fallbackFile ?? null;
}

/**
 * Optional local ambient audio hook for the commemorative film.
 * - Uses `preload="metadata"` + `loop=true` so audio never blocks initial paint.
 * - Applies smooth rAF fade-in (~1.5s) and fade-out (~0.8s) around a warm target volume (~0.40).
 * - Handles mobile autoplay policies gracefully: catches `NotAllowedError`, avoids console noise,
 *   and unlocks smoothly on the user's first gesture unless the user manually paused/muted.
 * - Remains completely silent with zero 404 requests if no `.mp3` has been added to `public/audio/`.
 */
export function useAmbientAudio(config: AudioConfig): AmbientAudioState {
  const resolvedSrc = useMemo(() => resolveLocalAudioPath(config), [config]);
  const configured = resolvedSrc !== null;
  const targetVolume = Math.max(0.05, Math.min(0.8, config.initialVolume ?? 0.4));

  const [runtimeFailed, setRuntimeFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrameRef = useRef<number | null>(null);
  const isMutedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const userPausedAudioRef = useRef(false);
  const autoplayAttemptedRef = useRef(false);
  const playRequestIdRef = useRef(0);
  const listenersRef = useRef<{
    onError: () => void;
    onPause: () => void;
    onPlay: () => void;
  } | null>(null);

  const available = configured && !runtimeFailed;

  const clearFade = useCallback(() => {
    if (fadeFrameRef.current !== null) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement | null => {
    if (!available || !resolvedSrc) return null;
    if (audioRef.current) return audioRef.current;

    const audio = new Audio(resolveAssetUrl(resolvedSrc));
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0;

    const onError = () => {
      clearFade();
      isPlayingRef.current = false;
      setIsPlaying(false);
      setRuntimeFailed(true);
    };
    const onPause = () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
    };
    const onPlay = () => {
      isPlayingRef.current = true;
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };

    audio.addEventListener('error', onError);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);

    listenersRef.current = { onError, onPause, onPlay };
    audioRef.current = audio;
    return audio;
  }, [available, clearFade, resolvedSrc]);

  const fadeTo = useCallback(
    (
      audio: HTMLAudioElement,
      toVolume: number,
      durationMs: number,
      onDone?: () => void,
    ) => {
      clearFade();
      const clampedTarget = Math.max(0, Math.min(1, toVolume));
      const startVolume = audio.volume;
      if (durationMs <= 16 || Math.abs(clampedTarget - startVolume) < 0.002) {
        audio.volume = clampedTarget;
        onDone?.();
        return;
      }

      const startAt = performance.now();
      const step = (now: number) => {
        const raw = Math.min(1, (now - startAt) / durationMs);
        // Smooth ease-out curve for gentle perceptual loudness transitions
        const eased = 1 - Math.pow(1 - raw, 2.2);
        audio.volume = Math.max(0, Math.min(1, startVolume + (clampedTarget - startVolume) * eased));
        if (raw < 1) {
          fadeFrameRef.current = window.requestAnimationFrame(step);
        } else {
          fadeFrameRef.current = null;
          audio.volume = clampedTarget;
          onDone?.();
        }
      };
      fadeFrameRef.current = window.requestAnimationFrame(step);
    },
    [clearFade],
  );

  const startPlayback = useCallback(
    async (fadeDurationMs: number): Promise<boolean> => {
      const audio = ensureAudioElement();
      if (!audio) return false;
      clearFade();
      userPausedAudioRef.current = false;
      const requestId = ++playRequestIdRef.current;
      try {
        audio.muted = isMutedRef.current;
        await audio.play();
        if (requestId !== playRequestIdRef.current || userPausedAudioRef.current) {
          audio.pause();
          return false;
        }
        isPlayingRef.current = true;
        setIsPlaying(true);
        setAutoplayBlocked(false);
        fadeTo(audio, isMutedRef.current ? 0 : targetVolume, fadeDurationMs);
        return true;
      } catch {
        if (requestId === playRequestIdRef.current) {
          isPlayingRef.current = false;
          setIsPlaying(false);
          setAutoplayBlocked(true);
        }
        return false;
      }
    },
    [clearFade, ensureAudioElement, fadeTo, targetVolume],
  );

  const play = useCallback(async (): Promise<boolean> => {
    return startPlayback(FADE_IN_MS);
  }, [startPlayback]);

  const pause = useCallback(() => {
    playRequestIdRef.current += 1;
    const audio = audioRef.current;
    userPausedAudioRef.current = true;
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (!audio) return;
    clearFade();
    fadeTo(audio, 0, FADE_OUT_MS, () => {
      audio.pause();
    });
  }, [clearFade, fadeTo]);

  const restart = useCallback(async () => {
    if (!available) return;
    clearFade();
    const existingAudio = audioRef.current;

    if (userPausedAudioRef.current) {
      if (existingAudio) {
        existingAudio.volume = 0;
        try {
          existingAudio.currentTime = 0;
        } catch {
          // Ignore seek before metadata is loaded
        }
      }
      return;
    }

    const audio = existingAudio ?? ensureAudioElement();
    if (!audio) return;

    // Silence briefly before seeking to 00:00 so replay re-aligns with the opening intro with zero click
    audio.volume = 0;
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek before metadata is loaded
    }
    await startPlayback(RESTART_FADE_IN_MS);
  }, [available, clearFade, ensureAudioElement, startPlayback]);

  const attemptAutoplay = useCallback(async () => {
    if (!available || autoplayAttemptedRef.current || userPausedAudioRef.current) return;
    autoplayAttemptedRef.current = true;
    await startPlayback(FADE_IN_MS);
  }, [available, startPlayback]);

  const togglePlay = useCallback(async () => {
    if (isPlayingRef.current) {
      pause();
    } else {
      await play();
    }
  }, [pause, play]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    const audio = audioRef.current;
    if (!audio) return;
    clearFade();

    if (nextMuted) {
      fadeTo(audio, 0, FADE_OUT_MS, () => {
        if (isMutedRef.current) {
          audio.muted = true;
        }
      });
    } else {
      audio.muted = false;
      if (isPlayingRef.current) {
        fadeTo(audio, targetVolume, UNMUTE_FADE_MS);
      }
    }
  }, [clearFade, fadeTo, targetVolume]);

  // Smoothly unlock blocked mobile autoplay on the user's first interaction anywhere outside the audio toggle
  useEffect(() => {
    if (!available || !autoplayBlocked || isPlaying || userPausedAudioRef.current) {
      return undefined;
    }

    const handleFirstGesture = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-audio-control="true"]')) return;
      if (userPausedAudioRef.current || isPlayingRef.current) return;
      void play();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, once: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [available, autoplayBlocked, isPlaying, play]);

  useEffect(() => {
    return () => {
      clearFade();
      const audio = audioRef.current;
      const listeners = listenersRef.current;
      if (audio) {
        if (listeners) {
          audio.removeEventListener('error', listeners.onError);
          audio.removeEventListener('pause', listeners.onPause);
          audio.removeEventListener('play', listeners.onPlay);
        }
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        audioRef.current = null;
        listenersRef.current = null;
      }
    };
  }, [clearFade]);

  const statusMessage = runtimeFailed
    ? ''
    : !available
      ? ''
      : isPlaying
        ? isMuted
          ? 'Música silenciada'
          : 'Música en reproducción'
        : autoplayBlocked
          ? 'Música lista para activar'
          : 'Música en pausa';

  return {
    available,
    configured,
    isPlaying,
    isMuted,
    autoplayBlocked,
    statusMessage,
    play,
    pause,
    restart,
    attemptAutoplay,
    togglePlay,
    toggleMute,
  };
}
