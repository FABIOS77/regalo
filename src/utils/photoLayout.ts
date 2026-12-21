import type { MemoryPhoto } from '../content/types';

export interface FrameDimensions {
  width: number;
  height: number;
}

/**
 * Computes proportional 3D frame dimensions preserving each photo's real aspect ratio.
 * Caps extreme panoramic widths (foto-10/12), tall portrait heights (foto-11),
 * and keeps low-resolution foto-14 intentionally compact.
 */
export function computeFrameDimensions(photo: MemoryPhoto): FrameDimensions {
  const aspect = photo.width / photo.height;

  if (photo.lowResolution) {
    // Cap long edge cleanly for both landscape (foto-14) and portrait (foto-22) low-res originals
    if (aspect >= 1) {
      const width = 1.92;
      return { width, height: width / aspect };
    }
    const height = 1.92;
    return { width: height * aspect, height };
  }

  if (aspect >= 1.8) {
    // Ultra-wide panoramic (2.167 -> 2.95 x 1.36)
    const width = 2.95;
    return { width, height: width / aspect };
  }

  if (aspect <= 0.6) {
    // Ultra-tall portrait (0.462 -> 1.15 x 2.50)
    const height = 2.5;
    return { width: height * aspect, height };
  }

  if (aspect >= 1) {
    // Standard landscape (4:3 -> 2.40 x 1.80)
    const width = 2.4;
    return { width, height: width / aspect };
  }

  // Standard portrait (3:4 -> 1.80 x 2.40)
  const height = 2.4;
  return { width: height * aspect, height };
}

/**
 * Returns a date label ONLY when verified or explicitly opted in by the editor.
 */
export function getVisibleDateLabel(photo: MemoryPhoto): string | null {
  if (!photo.dateLabel) return null;
  if (photo.dateStatus === 'verified' || photo.showDateLabel === true) {
    return photo.dateLabel;
  }
  return null;
}
