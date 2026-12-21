import gsap from 'gsap';
import type {
  ComputedFilmTimeline,
  MemoryPhoto,
  StorySceneBeat,
  StorySceneDefinition,
  StorySceneDraft,
  StorySceneId,
  TimelineStop,
} from '../../content/types';

export const READING_SPEED_WPS = 2.3;
export const VISUAL_BREATH_SEC = 2.6;
export const DEFAULT_MIN_BEAT_SEC = 6.0;
export const DEFAULT_MAX_BEAT_SEC = 14.0;
export const EXTENDED_MAX_BEAT_SEC = 15.0;

export interface ReadingDurationOptions {
  wps?: number;
  visualBreathSec?: number;
  minSec?: number;
  maxSec?: number;
}

export interface FilmTimelineCallbacks {
  onTick: (timeSec: number) => void;
  onComplete: () => void;
}

function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Counts readable words in a Spanish caption or narrative message.
 */
export function countWords(text: string): number {
  const normalized = text.trim();
  if (!normalized) return 0;
  return normalized.split(/\s+/).filter(Boolean).length;
}

/**
 * Computes an unhurried reading + viewing duration for a photo beat or title card.
 * Contract formula: clamp(2.6 + wordCount / 2.3, 6.0, 14.0) seconds (up to 15s for combined epigraphs).
 */
export function estimateReadingDuration(
  text: string,
  options: ReadingDurationOptions = {},
): number {
  const wps = options.wps ?? READING_SPEED_WPS;
  const visualBreathSec = options.visualBreathSec ?? VISUAL_BREATH_SEC;
  const minSec = options.minSec ?? DEFAULT_MIN_BEAT_SEC;
  const maxSec = Math.max(minSec, options.maxSec ?? DEFAULT_MAX_BEAT_SEC);
  const words = countWords(text);
  const raw = visualBreathSec + words / wps;
  return roundTenth(Math.max(minSec, Math.min(maxSec, raw)));
}

/**
 * Computes cumulative dynamic timestamps across all scenes and photo beats so
 * Three.js, 2D fallback, FilmOverlay, and FilmHud share one single source of truth.
 */
export function buildFilmTimeline(
  drafts: readonly StorySceneDraft[],
  photosById: Record<string, MemoryPhoto>,
): ComputedFilmTimeline {
  let cursor = 0;
  const scenes: StorySceneDefinition[] = [];
  const stops: TimelineStop[] = [];
  const sceneById = {} as Record<StorySceneId, StorySceneDefinition>;

  for (const draft of drafts) {
    const sceneStart = roundTenth(cursor);
    const beats: StorySceneBeat[] = [];

    if (draft.beats.length > 0) {
      for (let i = 0; i < draft.beats.length; i += 1) {
        const beatDraft = draft.beats[i];
        const photo = photosById[beatDraft.photoId];
        const isFirstBeat = i === 0;
        const captionText =
          beatDraft.numberBridge?.message ??
          beatDraft.subtitleOverride ??
          photo?.caption ??
          '';
        const epigraphText =
          isFirstBeat && !beatDraft.numberBridge && draft.epigraph ? draft.epigraph : '';
        const visibleText = [epigraphText, captionText].filter(Boolean).join(' ');
        const wordCount = countWords(visibleText);

        const explicitDuration = beatDraft.readingDurationSec ?? photo?.readingDurationSec;
        const minSec = Math.max(
          DEFAULT_MIN_BEAT_SEC,
          beatDraft.minDurationSec ?? photo?.minDurationSec ?? DEFAULT_MIN_BEAT_SEC,
        );
        const maxSec = epigraphText ? EXTENDED_MAX_BEAT_SEC : DEFAULT_MAX_BEAT_SEC;
        const durationSec =
          explicitDuration !== undefined
            ? roundTenth(Math.max(minSec, explicitDuration))
            : estimateReadingDuration(visibleText, { minSec, maxSec });

        const beatStart = roundTenth(cursor);
        const beatEnd = roundTenth(beatStart + durationSec);

        const beat: StorySceneBeat = {
          ...beatDraft,
          startSec: beatStart,
          endSec: beatEnd,
          durationSec,
          wordCount,
        };
        beats.push(beat);
        stops.push({
          id: `${draft.id}:${beatDraft.photoId}:${i}`,
          sceneId: draft.id,
          photoId: beatDraft.photoId,
          startSec: beatStart,
          endSec: beatEnd,
          durationSec,
        });
        cursor = beatEnd;
      }
    } else {
      const explicitDuration = draft.readingDurationSec;
      const minSec = draft.minDurationSec ?? (draft.id === 'la-historia-continua' ? 17.0 : 7.5);
      const maxSec = draft.id === 'la-historia-continua' ? 20.0 : 12.0;
      const durationSec =
        explicitDuration !== undefined
          ? roundTenth(Math.max(minSec, explicitDuration))
          : estimateReadingDuration(draft.statement ?? draft.label, {
              minSec,
              maxSec,
            });
      cursor = roundTenth(sceneStart + durationSec);
      stops.push({
        id: draft.id,
        sceneId: draft.id,
        photoId: null,
        startSec: sceneStart,
        endSec: cursor,
        durationSec,
      });
    }

    const sceneEnd = roundTenth(cursor);
    const sceneDef: StorySceneDefinition = {
      id: draft.id,
      order: draft.order,
      startSec: sceneStart,
      endSec: sceneEnd,
      durationSec: roundTenth(sceneEnd - sceneStart),
      label: draft.label,
      shortLabel: draft.shortLabel,
      statement: draft.statement,
      epigraph: draft.epigraph,
      beats,
    };
    scenes.push(sceneDef);
    sceneById[draft.id] = sceneDef;
  }

  const totalDurationSec = roundTenth(cursor);
  const endingScene = sceneById['la-historia-continua'] ?? scenes[scenes.length - 1];
  const endingStartSec = endingScene.startSec;
  // Hold the final constellation + closing statement comfortably before fading in the letter card
  const letterRevealSec = roundTenth(
    Math.min(totalDurationSec - 5.0, endingStartSec + Math.max(7.5, endingScene.durationSec * 0.48)),
  );
  const completedSec = roundTenth(Math.max(letterRevealSec + 4.5, totalDurationSec - 2.0));
  const sceneMarkersSec = scenes.slice(1).map((scene) => scene.startSec);

  return {
    scenes,
    sceneById,
    stops,
    sceneMarkersSec,
    totalDurationSec,
    endingStartSec,
    letterRevealSec,
    completedSec,
  };
}

export function findSceneAtTime(
  timeline: ComputedFilmTimeline,
  timeSec: number,
): StorySceneDefinition {
  const clamped = Math.max(0, Math.min(timeline.totalDurationSec, timeSec));
  for (let i = timeline.scenes.length - 1; i >= 0; i -= 1) {
    if (clamped >= timeline.scenes[i].startSec) {
      return timeline.scenes[i];
    }
  }
  return timeline.scenes[0];
}

export function findBeatAtTime(
  timeline: ComputedFilmTimeline,
  timeSec: number,
): { scene: StorySceneDefinition; beat: StorySceneBeat | null } {
  const scene = findSceneAtTime(timeline, timeSec);
  if (scene.beats.length === 0) return { scene, beat: null };
  for (const beat of scene.beats) {
    if (timeSec >= beat.startSec && timeSec < beat.endSec) {
      return { scene, beat };
    }
  }
  return { scene, beat: scene.beats[scene.beats.length - 1] };
}

/**
 * Returns the start timestamp of the previous or next photo/scene stop for HUD & keyboard stepping.
 */
export function findAdjacentBeatStart(
  timeline: ComputedFilmTimeline,
  timeSec: number,
  direction: -1 | 1,
): number {
  const stops = timeline.stops;
  if (stops.length === 0) return 0;

  const clamped = Math.max(0, Math.min(timeline.totalDurationSec, timeSec));
  let currentIdx = 0;
  for (let i = stops.length - 1; i >= 0; i -= 1) {
    if (clamped >= stops[i].startSec - 0.05) {
      currentIdx = i;
      break;
    }
  }

  if (direction === 1) {
    const nextIdx = currentIdx + 1;
    return nextIdx < stops.length ? stops[nextIdx].startSec : timeline.totalDurationSec;
  }

  // Going backward: step directly to the previous beat/scene stop for responsive single-tap UX
  const prevIdx = Math.max(0, currentIdx - 1);
  return stops[prevIdx].startSec;
}

/**
 * Single master GSAP timeline controller for the commemorative film.
 * Eliminates competing tweens and guarantees deterministic seek/pause/resume/replay/skip.
 */
export class FilmTimelineController {
  public readonly duration: number;
  private readonly callbacks: FilmTimelineCallbacks;
  private readonly proxy = { t: 0 };
  private tween: gsap.core.Tween | null = null;
  private disposed = false;

  constructor(durationSec: number, callbacks: FilmTimelineCallbacks) {
    this.duration = durationSec;
    this.callbacks = callbacks;
  }

  public getTime(): number {
    return this.proxy.t;
  }

  private ensureTween(): gsap.core.Tween {
    if (this.tween) return this.tween;
    this.tween = gsap.to(this.proxy, {
      t: this.duration,
      duration: this.duration,
      ease: 'none',
      paused: true,
      onUpdate: () => {
        if (!this.disposed) {
          this.callbacks.onTick(this.proxy.t);
        }
      },
      onComplete: () => {
        if (!this.disposed) {
          this.proxy.t = this.duration;
          this.callbacks.onTick(this.duration);
          this.callbacks.onComplete();
        }
      },
    });
    return this.tween;
  }

  public play(): void {
    if (this.disposed) return;
    const tween = this.ensureTween();
    if (this.proxy.t >= this.duration - 0.001) {
      tween.seek(0, true);
      this.proxy.t = 0;
    }
    tween.play();
  }

  public pause(): void {
    this.tween?.pause();
  }

  public seek(timeSec: number, suppressEvents = true): void {
    if (this.disposed) return;
    const clamped = Math.max(0, Math.min(this.duration, timeSec));
    const tween = this.ensureTween();
    tween.seek(clamped, suppressEvents);
    this.proxy.t = clamped;
    this.callbacks.onTick(clamped);
  }

  public restart(autoplay = true): void {
    if (this.disposed) return;
    this.kill();
    this.proxy.t = 0;
    this.callbacks.onTick(0);
    if (autoplay) {
      this.play();
    }
  }

  public kill(): void {
    if (this.tween) {
      this.tween.kill();
      this.tween = null;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.kill();
  }
}
