import type { RefObject } from 'react';
import { FastForward, Pause, Play } from 'lucide-react';
import { SCENE_MARKERS_SEC, storyContent } from '../../content/story';
import type { FilmState, StorySceneDefinition } from '../../content/types';
import { AudioControl } from '../audio/AudioControl';
import type { AmbientAudioState } from '../audio/useAmbientAudio';
import styles from './FilmHud.module.css';

interface FilmHudProps {
  filmState: FilmState;
  scene: StorySceneDefinition;
  displayTimeSec: number;
  audio: AmbientAudioState;
  progressFillRef: RefObject<HTMLDivElement | null>;
  pauseButtonRef: RefObject<HTMLButtonElement | null>;
  skipButtonRef: RefObject<HTMLButtonElement | null>;
  onTogglePlay: () => void;
  onSkipToEnding: () => void;
  onSeek: (timeSec: number) => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function FilmHud({
  filmState,
  scene,
  displayTimeSec,
  audio,
  progressFillRef,
  pauseButtonRef,
  skipButtonRef,
  onTogglePlay,
  onSkipToEnding,
  onSeek,
}: FilmHudProps) {
  const isCompleted = filmState === 'completed';
  const isPaused = filmState === 'paused';
  const showChapterTag = scene.order >= 2 && scene.order <= 6 && !isCompleted;

  return (
    <header className={styles.hud}>
      <div className={styles.topBar}>
        <p className={styles.chapterTag} aria-hidden={!showChapterTag}>
          {showChapterTag ? scene.label : ''}
        </p>

        <div className={styles.controls}>
          <AudioControl audio={audio} />

          {!isCompleted && (
            <>
              <button
                ref={pauseButtonRef}
                type="button"
                className={styles.controlBtn}
                onClick={onTogglePlay}
                aria-pressed={isPaused}
                aria-label={isPaused ? storyContent.hud.playLabel : storyContent.hud.pauseLabel}
              >
                {isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              </button>

              <button
                ref={skipButtonRef}
                type="button"
                className={styles.controlBtn}
                onClick={onSkipToEnding}
                aria-label={storyContent.hud.skipToEndingLabel}
              >
                <span className={styles.skipLabelFull}>{storyContent.hud.skipToEndingLabel}</span>
                <span className={styles.skipLabelShort}>{storyContent.hud.skipShortLabel}</span>
                <FastForward size={15} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      {!isCompleted && (
        <div className={styles.progressDock}>
          <div className={styles.progressTrackWrap}>
            <input
              type="range"
              className={styles.rangeInput}
              min={0}
              max={storyContent.totalDurationSec}
              step={1}
              value={Math.floor(displayTimeSec)}
              aria-label={storyContent.hud.progressLabel}
              aria-valuemin={0}
              aria-valuemax={storyContent.totalDurationSec}
              aria-valuenow={Math.floor(displayTimeSec)}
              aria-valuetext={`${formatClock(displayTimeSec)} de ${formatClock(storyContent.totalDurationSec)} — ${scene.label}`}
              onChange={(e) => onSeek(Number(e.target.value))}
            />
            <div className={styles.track} aria-hidden="true">
              <div ref={progressFillRef} className={styles.fill} />
              {SCENE_MARKERS_SEC.map((sec) => (
                <span
                  key={sec}
                  className={styles.marker}
                  style={{ left: `${(sec / storyContent.totalDurationSec) * 100}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
