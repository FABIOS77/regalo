import { Music2, Pause, Volume2, VolumeX } from 'lucide-react';
import { storyContent } from '../../content/story';
import type { AmbientAudioState } from './useAmbientAudio';
import styles from './AudioControl.module.css';

interface AudioControlProps {
  audio: AmbientAudioState;
}

/**
 * Compact audio control for both the film HUD and the secondary gallery.
 * - Renders an accessible icon-only control below 640px to keep narrow mobile headers clutter-free.
 * - Shows a gentle champagne pulse when audio is ready but paused by mobile autoplay policy.
 * - Hides automatically when no local audio file is present (zero 404 errors).
 */
export function AudioControl({ audio }: AudioControlProps) {
  if (!audio.configured) return null;

  const showEnablePrompt = audio.autoplayBlocked && !audio.isPlaying;
  const playToggleLabel = audio.isPlaying
    ? 'Pausar música'
    : storyContent.hud.enableMusicLabel;
  const muteToggleLabel = audio.isMuted
    ? storyContent.hud.unmuteLabel
    : storyContent.hud.muteLabel;

  return (
    <>
      {audio.available && (
        <div
          className={`${styles.controls} ${showEnablePrompt ? styles.controlsReady : ''}`}
          role="group"
          aria-label="Control de música"
          data-audio-control="true"
        >
          <button
            type="button"
            className={`${styles.iconButton} ${audio.isPlaying ? styles.active : ''} ${showEnablePrompt ? styles.readyPulse : ''}`}
            onClick={() => void audio.togglePlay()}
            aria-pressed={audio.isPlaying}
            aria-label={playToggleLabel}
            title={playToggleLabel}
          >
            {audio.isPlaying ? (
              <Pause size={16} aria-hidden="true" />
            ) : (
              <Music2 size={16} aria-hidden="true" />
            )}
            {showEnablePrompt && (
              <span className={styles.label}>{storyContent.hud.enableMusicLabel}</span>
            )}
          </button>

          {audio.isPlaying && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={audio.toggleMute}
              aria-pressed={audio.isMuted}
              aria-label={muteToggleLabel}
              title={muteToggleLabel}
            >
              {audio.isMuted ? (
                <VolumeX size={16} aria-hidden="true" />
              ) : (
                <Volume2 size={16} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {audio.statusMessage}
      </span>
    </>
  );
}
