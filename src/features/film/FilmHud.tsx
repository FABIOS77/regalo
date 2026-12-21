import type { RefObject } from 'react';
import { FastForward, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { getAdjacentBeatStart, SCENE_MARKERS_SEC, storyContent } from '../../content/story';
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
  onPrevBeat?: () => void;
  onNextBeat?: () => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

/**
 * Unobtrusive cinema HUD split cleanly into two safe zones:
 * - Top bar (0%-10%): non-truncating chapter label + audio + skip to finale.
 * - Bottom dock (86%-100%): Prev / Play-Pause / Next buttons + fluid timeline scrubber.
 */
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
  onPrevBeat,
  onNextBeat,
}: FilmHudProps) {
  const isCompleted = filmState === 'completed';
  const isPaused = filmState === 'paused';
  const showChapterTag = scene.order >= 2 && scene.order <= 6 && !isCompleted;
  const atStart = displayTimeSec <= 0.5;
  const totalSec = storyContent.totalDurationSec;

  const handlePrev = () => {
    if (onPrevBeat) {
      onPrevBeat();
      return;
    }
    onSeek(getAdjacentBeatStart(displayTimeSec, -1));
  };

  const handleNext = () => {
    if (onNextBeat) {
      onNextBeat();
      return;
    }
    onSeek(getAdjacentBeatStart(displayTimeSec, 1));
  };

  return (
    <header className={styles.hud}>
      <div className={styles.topBar}>
        <p className={styles.chapterTag} aria-hidden={!showChapterTag}>
          {showChapterTag && (
            <>
              <span className={styles.chapterShort}>{scene.shortLabel}</span>
              <span className={styles.chapterFull}>{scene.label}</span>
            </>
          )}
        </p>

        <div className={styles.topActions}>
          <AudioControl audio={audio} />

          {!isCompleted && (
            <button
              ref={skipButtonRef}
              type="button"
              className={styles.skipBtn}
              onClick={onSkipToEnding}
              aria-label={storyContent.hud.skipToEndingLabel}
            >
              <span className={styles.skipLabelFull}>{storyContent.hud.skipToEndingLabel}</span>
              <span className={styles.skipLabelShort}>{storyContent.hud.skipShortLabel}</span>
              <FastForward size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {!isCompleted && (
        <div className={styles.bottomDock}>
          <div className={styles.dockInner}>
            <div className={styles.transport} role="group" aria-label="Controles de reproducción">
              <button
                type="button"
                className={styles.transportBtn}
                onClick={handlePrev}
                disabled={atStart}
                aria-label={storyContent.hud.prevBeatLabel}
                title={storyContent.hud.prevBeatLabel}
              >
                <SkipBack size={16} aria-hidden="true" />
              </button>

              <button
                ref={pauseButtonRef}
                type="button"
                className={`${styles.transportBtn} ${styles.playBtn} ${isPaused ? styles.playBtnPaused : ''}`}
                onClick={onTogglePlay}
                aria-pressed={isPaused}
                aria-label={isPaused ? storyContent.hud.playLabel : storyContent.hud.pauseLabel}
                title={isPaused ? storyContent.hud.playLabel : storyContent.hud.pauseLabel}
              >
                {isPaused ? (
                  <Play size={17} aria-hidden="true" />
                ) : (
                  <Pause size={17} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                className={styles.transportBtn}
                onClick={handleNext}
                aria-label={storyContent.hud.nextBeatLabel}
                title={storyContent.hud.nextBeatLabel}
              >
                <SkipForward size={16} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.progressTrackWrap}>
              <input
                type="range"
                className={styles.rangeInput}
                min={0}
                max={totalSec}
                step={0.5}
                value={Math.min(totalSec, Math.max(0, displayTimeSec))}
                aria-label={storyContent.hud.progressLabel}
                aria-valuemin={0}
                aria-valuemax={totalSec}
                aria-valuenow={Math.floor(displayTimeSec)}
                aria-valuetext={`${formatClock(displayTimeSec)} de ${formatClock(totalSec)} — ${scene.label}`}
                onChange={(e) => onSeek(Number(e.target.value))}
              />
              <div className={styles.track} aria-hidden="true">
                <div ref={progressFillRef} className={styles.fill} />
                {SCENE_MARKERS_SEC.map((sec) => (
                  <span
                    key={sec}
                    className={styles.marker}
                    style={{ left: `${(sec / totalSec) * 100}%` }}
                  />
                ))}
              </div>
            </div>

            <span className={styles.timeReadout} aria-hidden="true">
              {formatClock(displayTimeSec)} / {formatClock(totalSec)}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
