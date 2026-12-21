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

/**
 * Optional local ambient audio hook (H08).
 * - Attempts gentle autoplay when the film begins if `public/audio/fondo.mp3` exists.
 * - If blocked by the browser or missing, fails silently without pausing the film
 *   or surfacing technical errors, leaving a discrete control to enable sound.
 * - Respects manual user pause on film replay and prevents mid-fade pause/play races.
 */
export function useAmbientAudio(config: AudioConfig): AmbientAudioState {
  const configured = useMemo(() => {
    if (config.enabled === false) return false;
    if (config.enabled === true) return true;
    return isLocalAudioAvailable(config.src);
  }, [config.enabled, config.src]);

  const [runtimeFailed, setRuntimeFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const isMutedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const userPausedAudioRef = useRef(false);
  const autoplayAttemptedRef = useRef(false);
  const listenersRef = useRef<{
    onError: () => void;
    onPause: () => void;
    onPlay: () => void;
  } | null>(null);

  const available = configured && !runtimeFailed;

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement | null => {
    if (!available) return null;
    if (audioRef.current) return audioRef.current;

    const audio = new Audio(resolveAssetUrl(config.src));
    audio.loop = true;
    audio.preload = 'auto';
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
  }, [available, clearFade, config.src]);

  const fadeTo = useCallback(
    (audio: HTMLAudioElement, targetVolume: number, onDone?: () => void) => {
      clearFade();
      const clampedTarget = Math.max(0, Math.min(1, targetVolume));
      const steps = 10;
      const startVolume = audio.volume;
      const delta = (clampedTarget - startVolume) / steps;
      let currentStep = 0;

      fadeTimerRef.current = window.setInterval(() => {
        currentStep += 1;
        const next = currentStep >= steps ? clampedTarget : startVolume + delta * currentStep;
        audio.volume = Math.max(0, Math.min(1, next));
        if (currentStep >= steps) {
          clearFade();
          onDone?.();
        }
      }, 40);
    },
    [clearFade],
  );

  const play = useCallback(async (): Promise<boolean> => {
    const audio = ensureAudioElement();
    if (!audio) return false;
    clearFade();
    userPausedAudioRef.current = false;
    try {
      audio.muted = isMutedRef.current;
      await audio.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      setAutoplayBlocked(false);
      fadeTo(audio, isMutedRef.current ? 0 : config.initialVolume);
      return true;
    } catch {
      isPlayingRef.current = false;
      setIsPlaying(false);
      setAutoplayBlocked(true);
      return false;
    }
  }, [clearFade, config.initialVolume, ensureAudioElement, fadeTo]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    userPausedAudioRef.current = true;
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (!audio) return;
    clearFade();
    fadeTo(audio, 0, () => {
      audio.pause();
    });
  }, [clearFade, fadeTo]);

  const restart = useCallback(async () => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
    }
    if (available && !autoplayBlocked && !userPausedAudioRef.current) {
      await play();
    }
  }, [available, autoplayBlocked, play]);

  const attemptAutoplay = useCallback(async () => {
    if (!available || autoplayAttemptedRef.current || userPausedAudioRef.current) return;
    autoplayAttemptedRef.current = true;
    await play();
  }, [available, play]);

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
    audio.muted = nextMuted;
    if (!nextMuted && isPlayingRef.current) {
      audio.volume = config.initialVolume;
    }
  }, [clearFade, config.initialVolume]);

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
