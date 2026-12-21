# AGENT-4 — Galería Editorial, Carta Final y Pipeline de Calidad de Imágenes (Wave 1)

## Contexto
Más allá del film principal, la experiencia incluye la carta final (`FinaleLetter`), la galería editorial (`EditorialGallery`, `ChapterNav`, `PhotoModal`) y el pipeline de procesamiento de fotos (`scripts/process-photos.mjs`, `scripts/verify-public-assets.mjs`). Debes auditar y pulir la UI móvil/desktop de esas secciones, eliminar cualquier mención innecesaria a "18 fotos" y dejar el pipeline de imágenes configurado con mejor balance calidad/peso.

## POR VERIFICAR (Antes de editar)
1. Leer `src/features/memories/ChapterNav.*`, `EditorialGallery.*`, `PhotoModal.*`, `src/features/finale/FinaleLetter.*`, `scripts/process-photos.mjs`, `scripts/verify-public-assets.mjs`.
2. Verificar las dimensiones y parámetros de compresión WebP configurados actualmente en `scripts/process-photos.mjs` (ej. `maxWidth`, `quality`, `effort`), y los umbrales de tamaño máximo en `scripts/verify-public-assets.mjs` (para no romper el script de verificación si las fotos suben de peso en una futura re-exportación).
3. Verificar si `PhotoModal.tsx` carga `full/` y si `EditorialGallery.tsx` o `FinaleLetter.tsx` mencionan "18 fotos".

## In Scope
- **Auditoría y pulido UI de `FinaleLetter` (`FinaleLetter.tsx` / `FinaleLetter.module.css`):**
  - Revisar espaciado, tipografía y scroll en `360px`–`430px` para que la carta se lea con calidez, sin recortes con `TopBar` ni botones apretados al final ("Volver a ver", "Explorar recuerdos").
  - Eliminar cualquier referencia técnica a "18 fotos" si existe.
- **Auditoría y pulido UI de `EditorialGallery`, `ChapterNav` y `PhotoModal`:**
  - `ChapterNav`: garantizar desplazamiento horizontal suave (scroll-snap / sin cortes en `...` ni desborde de página) en mobile.
  - `EditorialGallery`: asegurar cards equilibradas en mobile (1 o 2 columnas limpias según viewport), `loading="lazy"`, `decoding="async"`, `aspect-ratio` consistente y captions sin cortes bruscos.
  - `PhotoModal`: asegurar que siempre cargue la versión `full/` con máxima nitidez, botón de cierre accesible (`>= 44px`), navegación anterior/siguiente cómoda con swipe o botones en mobile, y caption legible sin tapar la imagen.
- **Optimización del pipeline de imágenes (`scripts/process-photos.mjs` y `scripts/verify-public-assets.mjs`):**
  - Mejorar presets de `process-photos.mjs` para futuras re-exportaciones desde fotos originales:
    - `full/`: lado largo `1920px` (o `2048px`), `webp({ quality: 88, smartSubsample: true, effort: 5 })` (evitar compresión agresiva que lava rostros y texturas).
    - `thumbs/`: lado largo `720px` (o `800px`), `webp({ quality: 82 })`.
  - Ajustar los límites de peso en `verify-public-assets.mjs` (si tiene caps estrictos en KB) para que acepte archivos `full/` de mayor calidad (~450–650 KB) sin fallar el CI.
  - **IMPORTANTE:** NO re-ejecutar `process-photos.mjs` tomando como origen los `.webp` ya comprimidos de `public/images/full/` (eso solo añadiría artefactos). Documentar en el reporte cómo el usuario puede re-correrlo si conserva sus fotos originales.

## Out of Scope
- NO editar `src/app/App.tsx`, `TopBar`, `FilmOverlay`, `FilmHud`, `CinematicFilmScene.ts`, `src/content/*` ni `public/images/**/*`.

## Files Allowed (Escritura Exclusiva)
- `src/features/memories/ChapterNav.tsx`
- `src/features/memories/ChapterNav.module.css`
- `src/features/memories/EditorialGallery.tsx`
- `src/features/memories/EditorialGallery.module.css`
- `src/features/memories/PhotoModal.tsx`
- `src/features/memories/PhotoModal.module.css`
- `src/features/finale/FinaleLetter.tsx`
- `src/features/finale/FinaleLetter.module.css`
- `scripts/process-photos.mjs`
- `scripts/verify-public-assets.mjs`

## Verification
- Ejecutar el script de verificación de assets (`node scripts/verify-public-assets.mjs` o script npm equivalente, `POR VERIFICAR`) y confirmar que pasa con los assets actuales.
- Revisar en `360x800`, `390x844` y `1440x900` la carta final, la navegación por capítulos, la galería y el modal de foto abierta.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- Carta final, navegación por capítulos, galería y modal sin defectos de layout mobile/desktop y sin menciones a "18 fotos".
- `PhotoModal` muestra siempre la imagen en `full/`.
- `process-photos.mjs` y `verify-public-assets.mjs` actualizados a un perfil de alta nitidez sin romper el CI actual.

## Reporte Final Requerido
Entregar: archivos modificados, parámetros anteriores vs. nuevos de `process-photos.mjs` (resolución/quality encontrados), hallazgos de UI corregidos en galería/carta e instrucción breve para que el usuario re-procese desde originales si los tiene.