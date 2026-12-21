# AGENT-0 — Ingesta de Fotos Originales HD (19) y Emparejamiento de Captions (Wave 0)

## Contexto
El usuario colocó las fotos originales (sin pasar por WhatsApp) en `C:\Users\saldi\Documents\regalo\fotos\fotosOriginal`. Hay 19 archivos (1 más que los 18 anteriores) y algunas fotos fueron cambiadas. Debes reprocesarlas en alta nitidez WebP, mantener correspondencia exacta entre cada fotografía y su texto en `src/content/photos.ts`, y eliminar cualquier suposición fija de "18 fotos" en los scripts de assets.

## POR VERIFICAR (Antes de editar)
1. Listar todos los archivos en `C:\Users\saldi\Documents\regalo\fotos\fotosOriginal` (verificar extensiones, orientaciones EXIF y resoluciones reales).
2. Leer `scripts/process-photos.mjs`, `scripts/verify-public-assets.mjs`, `src/content/photos.ts` y `docs/photo-inventory.md`.
3. Inspeccionar visualmente (o por nombre/fecha/EXIF) qué fotos de `fotosOriginal` coinciden con las 18 actuales y cuáles son las fotos cambiadas + la foto #19 nueva.

## In Scope
- Re-generar `public/images/full/foto-01.webp` … `foto-19.webp` y `public/images/thumbs/foto-01.webp` … `foto-19.webp` directamente desde `C:\Users\saldi\Documents\regalo\fotos\fotosOriginal`:
  - Aplicar rotación automática según EXIF (`sharp().rotate()`) para que ninguna foto salga girada.
  - Perfil `full/`: lado largo `1920px` (sin agrandar si el original es menor: `withoutEnlargement: true`), WebP `quality: 88`, `smartSubsample: true`, `effort: 5`.
  - Perfil `thumbs/`: lado largo `760px`, `withoutEnlargement: true`, WebP `quality: 82`.
- Actualizar `src/content/photos.ts`:
  - Verificar `width`, `height` y orientación (`portrait`/`landscape`) reales de las 19 fotos generadas.
  - Conservar los mensajes de las fotos que siguen siendo las mismas.
  - Para las fotos que cambiaron y para la nueva `foto-19`, redactar `alt` descriptivo real y ajustar el mensaje/capítulo/etapa coherente con la imagen y con el tono cálido del proyecto (sin inventar fechas o lugares que no consten, y sin mencionar conteos de fotos).
- Actualizar `scripts/verify-public-assets.mjs` para validar dinámicamente la lista de `src/content/photos.ts` (o las 19 fotos) con límites de peso acordes a WebP de alta calidad (~800 KB–1 MB máx. por foto `full/`).
- Actualizar `docs/photo-inventory.md` con el mapeo exacto `archivo original -> foto-XX.webp`.

## Out of Scope
- NO modificar ni borrar los archivos originales dentro de `C:\Users\saldi\Documents\regalo\fotos\fotosOriginal` (solo lectura).
- NO editar `filmTimeline.ts`, `CinematicFilmScene.ts`, `useAmbientAudio.ts` ni `App.tsx`.

## Files Allowed (Escritura Exclusiva)
- `public/images/full/*`
- `public/images/thumbs/*`
- `src/content/photos.ts`
- `scripts/process-photos.mjs`
- `scripts/verify-public-assets.mjs`
- `docs/photo-inventory.md`

## Verification
- Ejecutar `node scripts/verify-public-assets.mjs` y confirmar que las 19 fotos existen en `full/` y `thumbs/` sin errores.
- Confirmar que ninguna imagen `full/` quedó con peso anormalmente bajo/degradado ni orientación invertida.
- Ejecutar `npx tsc --noEmit` (confirmar que `photos.ts` cumple estrictamente con `src/content/types.ts`).

## Done Criteria
- 19 imágenes nítidas en `public/images/full/` y `public/images/thumbs/` generadas desde `fotosOriginal`.
- `src/content/photos.ts` con dimensiones reales y textos alineados a las fotos nuevas/cambiadas.
- `scripts/verify-public-assets.mjs` pasando al 100%.

## Reporte Final Requerido
Entregar: tabla `foto-XX.webp <-> archivo original` indicando cuáles se mantuvieron, cuáles cambiaron y cuál es la nueva `foto-19`, además de pesos finales (KB) y dimensiones reales.