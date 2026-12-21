# AGENT-0 — Procesado de 3 Fotos Nuevas (Boda + Hace 10 Años) y Recorte de Mensajes Largos (Wave 0)

## Contexto
Se añadirán 3 fotos nuevas (`boda 1`, `boda 2`, `foto extra`) ya guardadas localmente para llegar a 22 fotos y se recortarán los mensajes más largos de `src/content/photos.ts` (y `story.ts` si aplica) para eliminar las esperas prolongadas sin quitar emotividad.

## POR VERIFICAR (Antes de editar)
1. Localizar `boda 1.*`, `boda 2.*` y `foto extra.*` en `C:\Users\saldi\Documents\regalo\fotos\fotosOriginal` (o subcarpetas bajo `C:\Users\saldi\Documents\regalo\fotos\`). Verificar extensiones, resoluciones nativas y orientación EXIF.
2. Leer `src/content/photos.ts`, `src/content/story.ts`, `src/content/types.ts`, `scripts/process-photos.mjs`, `scripts/verify-public-assets.mjs` y `docs/photo-inventory.md`.
3. Verificar si `verify-public-assets.mjs` o `CinematicFilmScene.ts` (solo lectura) asume que el orden del array `photos` debe coincidir con `foto-01..foto-22` o si usa libremente las rutas definidas en cada objeto de `photos.ts`.
4. Identificar cuáles son exactamente los 4–6 mensajes más largos hoy en `src/content/photos.ts` (conteo de palabras por foto).

## In Scope
- **Procesar las 3 nuevas fotos a WebP HD (`foto-20.webp`, `foto-21.webp`, `foto-22.webp` en `full/` y `thumbs/`):**
  - Usar `sharp().rotate()` para respetar EXIF.
  - `full/`: lado largo máximo `1920px`, `withoutEnlargement: true` (CRÍTICO para no inflar las fotos antiguas de boda ni `foto extra`), `webp({ quality: 88, smartSubsample: true, effort: 5 })`.
  - `thumbs/`: lado largo máximo `760px`, `withoutEnlargement: true`, `webp({ quality: 82 })`.
  - Dejar intactas `foto-01.webp` a `foto-19.webp` (salvo que necesites re-indexar por restricción verificada del pipeline, en cuyo caso preserva exactamente sus calidades HD actuales).
- **Insertar las 3 nuevas fotos en orden cronológico dentro de `src/content/photos.ts`:**
  - **Posición inicial (`boda 1` → `foto-20.webp`):** orientación `portrait`, `width`/`height` reales, `alt` fiel (novios frente a frente tomados de la mano entre columnas blancas), mensaje breve y emotivo sobre el comienzo hace 35 años (sin mencionar conteo de fotos).
  - **Segunda posición (`boda 2` → `foto-21.webp`):** orientación `landscape`, `width`/`height` reales, `alt` fiel (retrato cercano de ambos el día de su boda), mensaje cálido sobre la promesa y la complicidad desde el primer día.
  - **Posición puente (`foto extra` → `foto-22.webp`):** ubicada cronológicamente entre la boda y el bloque de fotos recientes (~10 años atrás), orientación `portrait`, `width`/`height` reales, `alt` fiel (pareja abrazada en un sendero rodeado de árboles), mensaje cálido sobre el paso de los años caminando juntos.
- **Recortar únicamente los mensajes demasiado largos en `src/content/photos.ts` (y textos puente largos en `src/content/story.ts`):**
  - Mantener intacta la esencia emocional y los recuerdos reales de cada foto, pero reducir los textos extensos a **~10–18 palabras** (1–2 líneas limpias) para que se lean con naturalidad y no obliguen a congelar la foto demasiados segundos.
  - No inventar datos ni mencionar números de fotos ("22 fotos").
- **Actualizar `scripts/verify-public-assets.mjs` y `docs/photo-inventory.md`:**
  - Asegurar que `verify-public-assets.mjs` valide dinámicamente todas las entradas de `src/content/photos.ts` (22 fotos) en `full/` y `thumbs/`.
  - Documentar las 3 nuevas fotos en `docs/photo-inventory.md`.

## Out of Scope
- NO tocar `public/audio/fondo.mp3` ni ningún archivo de `src/features/audio/*`.
- NO editar `filmTimeline.ts`, `CinematicFilmScene.ts`, componentes React ni `App.tsx`.
- NO modificar ni borrar archivos en la carpeta local `C:\Users\saldi\Documents\regalo\fotos\`.

## Files Allowed (Escritura Exclusiva)
- `public/images/full/foto-20.webp`, `public/images/full/foto-21.webp`, `public/images/full/foto-22.webp` (y sus equivalentes en `public/images/thumbs/`)
- `src/content/photos.ts`
- `src/content/story.ts`
- `scripts/process-photos.mjs`
- `scripts/verify-public-assets.mjs`
- `docs/photo-inventory.md`

## Verification
- Ejecutar `node scripts/verify-public-assets.mjs` → 22 fotos validadas al 100%.
- Ejecutar `npx tsc --noEmit` → exit code `0`.
- Revisar tabla de conteo de palabras por foto: ninguna foto debe tener un texto desproporcionadamente largo frente al resto.

## Done Criteria
- 22 fotos activas en `src/content/photos.ts` con dimensiones reales y las 3 nuevas integradas en orden cronológico coherente.
- Mensajes largos condensados con sensibilidad y calidez.
- `verify-public-assets.mjs` en verde.

## Reporte Final Requerido
Entregar:
1. Rutas y dimensiones reales de `foto-20.webp`, `foto-21.webp` y `foto-22.webp` (KB y px).
2. Orden final de los 22 elementos en `photos.ts` (indicando dónde quedaron `boda 1`, `boda 2` y `foto extra`).
3. Comparativa breve de los mensajes que se recortaron (palabras antes vs. después) para que `AGENT-1` calibre el timeline.