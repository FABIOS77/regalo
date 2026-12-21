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

export const TARGET_TOTAL_DURATION_SEC = 175.2;
export const READING_SPEED_WPS = 2.6;
export const VISUAL_BREATH_SEC = 2.4;
export const DEFAULT_MIN_BEAT_SEC = 5.0;
export const DEFAULT_MAX_BEAT_SEC = 8.1;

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
 * Computes a fluid reading + viewing duration for a photo beat or title card,
 * avoiding sluggish static pauses while preserving comfortable reading speed.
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
 * Water-filling proportional normalization so all photo beats sum cleanly to `targetBudgetSec`
 * while every individual photo strictly respects `[minSec, maxSec]` (zero stalled photos).
 */
function normalizeDurationsToBudget(
  rawDurations: number[],
  targetBudgetSec: number,
  minSec: number,
  maxSec: number,
): number[] {
  const n = rawDurations.length;
  if (n === 0) return [];

  const values = rawDurations.map((d) => Math.max(minSec, Math.min(maxSec, d)));
  const locked = new Array<boolean>(n).fill(false);

  for (let pass = 0; pass < 8; pass += 1) {
    let lockedSum = 0;
    let freeSum = 0;
    for (let i = 0; i < n; i += 1) {
      if (locked[i]) lockedSum += values[i];
      else freeSum += values[i];
    }
    const remainingBudget = targetBudgetSec - lockedSum;
    if (freeSum <= 0.001) break;

    const scale = remainingBudget / freeSum;
    let newlyLocked = false;
    for (let i = 0; i < n; i += 1) {
      if (locked[i]) continue;
      const scaled = values[i] * scale;
      if (scaled <= minSec) {
        values[i] = minSec;
        locked[i] = true;
        newlyLocked = true;
      } else if (scaled >= maxSec) {
        values[i] = maxSec;
        locked[i] = true;
        newlyLocked = true;
      } else {
        values[i] = scaled;
      }
    }
    if (!newlyLocked) break;
  }

  // Round to tenths and absorb tiny rounding residual on flexible mid-range beats
  const rounded = values.map(roundTenth);
  let residualTenths = Math.round((targetBudgetSec - rounded.reduce((a, b) => a + b, 0)) * 10);
  let guard = 0;
  while (residualTenths !== 0 && guard < n * 4) {
    const idx = guard % n;
    const step = residualTenths > 0 ? 0.1 : -0.1;
    const candidate = roundTenth(rounded[idx] + step);
    if (candidate >= minSec && candidate <= maxSec) {
      rounded[idx] = candidate;
      residualTenths += residualTenths > 0 ? -1 : 1;
    }
    guard += 1;
  }
  return rounded;
}

/**
 * Computes cumulative dynamic timestamps across all scenes and photo beats (e.g. 22 photos)
 * normalized to `TARGET_TOTAL_DURATION_SEC` (175.2 s) so audio sync stays locked within ±1.0 s.
 */
export function buildFilmTimeline(
  drafts: readonly StorySceneDraft[],
  photosById: Record<string, MemoryPhoto>,
): ComputedFilmTimeline {
  // Pass 1: measure bookend (beat-less) scene durations and raw weights for every photo beat
  const fixedSceneDurations = new Map<StorySceneId, number>();
  let fixedBookendsSec = 0;

  interface PendingBeat {
    sceneId: StorySceneId;
    beatIndex: number;
    draft: StorySceneDraft['beats'][number];
    wordCount: number;
    rawWeight: number;
  }
  const pendingBeats: PendingBeat[] = [];

  for (const draft of drafts) {
    if (draft.beats.length === 0) {
      const explicitDuration = draft.readingDurationSec;
      const minSec = draft.minDurationSec ?? (draft.id === 'la-historia-continua' ? 16.0 : 4.0);
      const maxSec = draft.id === 'la-historia-continua' ? 18.0 : 8.0;
      const dur =
        explicitDuration !== undefined
          ? roundTenth(Math.max(3.5, explicitDuration))
          : estimateReadingDuration(draft.statement ?? draft.label, { minSec, maxSec });
      fixedSceneDurations.set(draft.id, dur);
      fixedBookendsSec += dur;
    } else {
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

        let rawWeight =
          beatDraft.readingDurationSec ??
          photo?.readingDurationSec ??
          estimateReadingDuration(visibleText, {
            minSec: DEFAULT_MIN_BEAT_SEC,
            maxSec: DEFAULT_MAX_BEAT_SEC,
          });

        // Subtle emotional breathing room for the cake 32->35 bridge & opening wedding reveal
        if (beatDraft.numberBridge) {
          rawWeight = Math.min(DEFAULT_MAX_BEAT_SEC, rawWeight + 0.8);
        } else if (pendingBeats.length === 0) {
          rawWeight = Math.min(DEFAULT_MAX_BEAT_SEC, rawWeight + 0.4);
        }

        pendingBeats.push({
          sceneId: draft.id,
          beatIndex: i,
          draft: beatDraft,
          wordCount,
          rawWeight,
        });
      }
    }
  }

  // Pass 2: normalize photo beat durations to hit exact TARGET_TOTAL_DURATION_SEC budget
  const beatBudgetSec = Math.max(
    pendingBeats.length * DEFAULT_MIN_BEAT_SEC,
    roundTenth(TARGET_TOTAL_DURATION_SEC - fixedBookendsSec),
  );
  const normalizedBeatDurations = normalizeDurationsToBudget(
    pendingBeats.map((b) => b.rawWeight),
    beatBudgetSec,
    DEFAULT_MIN_BEAT_SEC,
    DEFAULT_MAX_BEAT_SEC,
  );

  const beatDurationLookup = new Map<string, { durationSec: number; wordCount: number }>();
  pendingBeats.forEach((pb, idx) => {
    beatDurationLookup.set(`${pb.sceneId}:${pb.beatIndex}`, {
      durationSec: normalizedBeatDurations[idx],
      wordCount: pb.wordCount,
    });
  });

  // Pass 3: assemble cumulative timeline timestamps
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
        const computed = beatDurationLookup.get(`${draft.id}:${i}`)!;
        const beatStart = roundTenth(cursor);
        const beatEnd = roundTenth(beatStart + computed.durationSec);

        const beat: StorySceneBeat = {
          ...beatDraft,
          startSec: beatStart,
          endSec: beatEnd,
          durationSec: computed.durationSec,
          wordCount: computed.wordCount,
        };
        beats.push(beat);
        stops.push({
          id: `${draft.id}:${beatDraft.photoId}:${i}`,
          sceneId: draft.id,
          photoId: beatDraft.photoId,
          startSec: beatStart,
          endSec: beatEnd,
          durationSec: computed.durationSec,
        });
        cursor = beatEnd;
      }
    } else {
      const durationSec = fixedSceneDurations.get(draft.id) ?? 4.0;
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
  const letterRevealSec = roundTenth(
    Math.min(totalDurationSec - 5.0, endingStartSec + Math.max(7.0, endingScene.durationSec * 0.45)),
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
