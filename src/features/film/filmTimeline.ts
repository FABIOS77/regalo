import gsap from 'gsap';

export interface FilmTimelineCallbacks {
  onTick: (timeSec: number) => void;
  onComplete: () => void;
}

/**
 * Single master GSAP timeline controller for the entire 95-second commemorative film.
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
