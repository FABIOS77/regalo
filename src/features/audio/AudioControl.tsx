import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { AmbientAudioState } from './useAmbientAudio';
import styles from './AudioControl.module.css';

interface AudioControlProps {
  audio: AmbientAudioState;
}

export function AudioControl({ audio }: AudioControlProps) {
  if (!audio.configured) return null;

  return (
    <>
      {audio.available && (
        <div className={styles.controls} role="group" aria-label="Control de música">
          <button
            type="button"
            className={`${styles.iconButton} ${audio.isPlaying ? styles.active : ''}`}
            onClick={() => void audio.togglePlay()}
            aria-pressed={audio.isPlaying}
            aria-label={audio.isPlaying ? 'Pausar música' : 'Reproducir música'}
          >
            {audio.isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            <span className={styles.label}>{audio.isPlaying ? 'Pausa' : 'Música'}</span>
          </button>

          {audio.isPlaying && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={audio.toggleMute}
              aria-pressed={audio.isMuted}
              aria-label={audio.isMuted ? 'Activar sonido' : 'Silenciar música'}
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
