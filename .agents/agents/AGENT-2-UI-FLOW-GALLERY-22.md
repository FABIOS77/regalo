# AGENT-2 — Fluidez de Captions, HUD, Fallback 2D y Galería para 22 Fotos (Wave 1)

## Contexto
Con 22 fotos pasando a un ritmo más fluido (~5–8 s por foto) y con la incorporación de las fotos de boda y de hace 10 años, debes garantizar que `FilmOverlay`, `FilmHud`, `FallbackFilm2D` y la galería editorial (`ChapterNav`, `EditorialGallery`, `PhotoModal`) funcionen con precisión para las 22 fotos y acompañen el ritmo más ágil sin retrasos de animación de texto.

## POR VERIFICAR (Antes de editar)
1. Leer `FilmOverlay.tsx`, `FilmOverlay.module.css`, `FilmHud.tsx`, `FallbackFilm2D.tsx`, `ChapterNav.tsx`, `EditorialGallery.tsx`, `PhotoModal.tsx` y el reporte de `AGENT-0`.
2. Buscar cualquier lógica de paginación, filtrado de capítulos o límites fijos que pudieran excluir las 3 nuevas fotos o romper la navegación anterior/siguiente en `PhotoModal`.
3. Revisar las duraciones de transición CSS (`transition-duration` / `animation-delay`) en `FilmOverlay.module.css` para confirmar que el texto entra rápido apenas llega la foto y no "roba" segundos útiles de lectura.

## In Scope
- **Respuesta ágil en `FilmOverlay` (`FilmOverlay.tsx` / `FilmOverlay.module.css`):**
  - Ajustar las curvas/tiempos de entrada y salida del texto (ej. entrada `~350–450ms`, salida `~250–300ms`) para que el caption aparezca casi al instante con la foto y el espectador disfrute tanto la imagen como la frase sin demora.
  - Verificar que en `360px` y `390px` los captions recortados luzcan equilibrados (1–2 líneas limpias) justo debajo de la foto.
- **Sincronización de `FilmHud` y `FallbackFilm2D`:**
  - Confirmar que la barra de progreso y botones `Anterior`/`Siguiente` recorren limpiamente las 22 fotos y los saltos de escena del nuevo timeline.
  - Confirmar que `FallbackFilm2D` renderiza las 22 fotos (`full/`) respetando `object-fit: contain` (incluyendo las verticales `boda 1` y `foto extra` y la horizontal `boda 2`) con el mismo ritmo fluido.
- **Galería Editorial y Modal (`ChapterNav`, `EditorialGallery`, `PhotoModal`):**
  - Confirmar que los capítulos muestran correctamente las 22 fotos sin dejar ninguna fuera.
  - Confirmar navegación cíclica o secuencial completa (`1..22`) en `PhotoModal` cargando `full/`.

## Out of Scope
- NO tocar `public/audio/*`, `src/features/audio/*`, `src/content/*`, `filmTimeline.ts`, `CinematicFilmScene.ts` ni `App.tsx`.

## Files Allowed (Escritura Exclusiva)
- `src/features/film/FilmOverlay.tsx`
- `src/features/film/FilmOverlay.module.css`
- `src/features/film/FilmHud.tsx`
- `src/features/film/FallbackFilm2D.tsx`
- `src/features/memories/ChapterNav.tsx`
- `src/features/memories/EditorialGallery.tsx`
- `src/features/memories/PhotoModal.tsx`

## Verification
- Probar en `360x800`, `390x844` y `1440x900`:
  - Entrada/salida ágil de captions sin parpadeos.
  - Navegación `Anterior`/`Siguiente` del HUD y del `PhotoModal` pasando por las 22 fotos sin saltos ni errores.
  - Todos los capítulos de `EditorialGallery` muestran sus fotos correspondientes incluidas las 3 nuevas.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- UI 2D/overlay/galería 100% compatible con 22 fotos y ritmo fluido.
- Sin menciones residuales a conteos fijos de fotos.

## Reporte Final Requerido
Entregar: archivos modificados, tiempos de transición ajustados en `FilmOverlay` y confirmación de cobertura de las 22 fotos en galería, modal y fallback 2D.