import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { storyContent } from '../../content/story';
import type { AmbientAudioState } from './useAmbientAudio';
import styles from './AudioControl.module.css';

interface AudioControlProps {
  audio: AmbientAudioState;
}

/**
 * Compact audio control for both the film HUD and the secondary gallery.
 * Hidden automatically when no local audio file is present (zero 404 errors).
 */
export function AudioControl({ audio }: AudioControlProps) {
  if (!audio.configured) return null;

  const showEnablePrompt = audio.autoplayBlocked && !audio.isPlaying;

  return (
    <>
      {audio.available && (
        <div className={styles.controls} role="group" aria-label="Control de música">
          <button
            type="button"
            className={`${styles.iconButton} ${audio.isPlaying ? styles.active : ''}`}
            onClick={() => void audio.togglePlay()}
            aria-pressed={audio.isPlaying}
            aria-label={audio.isPlaying ? 'Pausar música' : storyContent.hud.enableMusicLabel}
          >
            {audio.isPlaying ? (
              <Pause size={16} aria-hidden="true" />
            ) : (
              <Play size={16} aria-hidden="true" />
            )}
            {showEnablePrompt && <span className={styles.label}>{storyContent.hud.enableMusicLabel}</span>}
          </button>

          {audio.isPlaying && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={audio.toggleMute}
              aria-pressed={audio.isMuted}
              aria-label={audio.isMuted ? storyContent.hud.unmuteLabel : storyContent.hud.muteLabel}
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
