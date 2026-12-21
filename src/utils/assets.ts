/**
 * Resolves a path inside `public/` respecting Vite's configured `base` (`/regalo/`).
 */
export function resolveAssetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${relativePath.replace(/^\/+/, '')}`;
}

/**
 * Returns true when the configured audio file was detected locally in `public/audio/` at build time.
 * Prevents 404 console errors when no optional music file has been placed yet.
 */
export function isLocalAudioAvailable(relativePath: string): boolean {
  const normalized = relativePath.replace(/^\/+/, '');
  return __LOCAL_AUDIO_FILES__.includes(normalized);
}
