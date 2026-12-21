# AGENT-3 — Integración Final, Verificación de 19 Fotos + Ritmo + Audio y QA (Wave 2)

## Contexto
Wave 0 y Wave 1 completaron el reprocesamiento de las 19 fotos originales, la aceleración de la apertura/`foto-01` y las mejoras de audio. Tu trabajo es verificar e integrar cualquier ajuste menor necesario en `App.tsx`, `FallbackFilm2D.tsx` y `EditorialGallery.tsx`, pasar todo el `MERGE-GATE.md` y documentar la auditoría.

## POR VERIFICAR (Antes de editar)
1. Leer los reportes de `AGENT-0`, `AGENT-1` y `AGENT-2`.
2. Leer `src/app/App.tsx`, `src/features/film/FallbackFilm2D.tsx` y `src/features/memories/EditorialGallery.tsx` buscando cualquier referencia fija a `18` o desfase con el nuevo timeline/audio.

## In Scope
- Conectar o ajustar `App.tsx`, `FallbackFilm2D.tsx` y `EditorialGallery.tsx` si requieren cambios mínimos para soportar las 19 fotos, el inicio más ágil o el nuevo comportamiento de audio (ej. desbloquear audio suavemente con la primera interacción del usuario si está disponible).
- Ejecutar todas las validaciones de build, assets y QA visual multi-viewport.
- Registrar el resultado en `docs/quality-audit.md`.

## Out of Scope
- NO modificar `public/images/*` ni reescribir `CinematicFilmScene.ts` o `useAmbientAudio.ts` salvo reporte exacto de bug bloqueante.

## Files Allowed (Escritura Exclusiva)
- `src/app/App.tsx`
- `src/features/film/FallbackFilm2D.tsx`
- `src/features/memories/EditorialGallery.tsx`
- `docs/quality-audit.md`

## Verification
1. `npx tsc --noEmit`
2. `node scripts/verify-public-assets.mjs`
3. `npm run build`
4. `npm run preview` revisando en `360x800`, `390x844` y `1440x900`:
   - Arranque y `foto-01` con ritmo ágil.
   - Nitidez real de las 19 fotos originales (especialmente las que antes eran muy livianas).
   - Correspondencia correcta entre cada foto y su mensaje (incluyendo cambiadas y `foto-19`).
   - Botón de audio y ausencia total de errores en consola.

## Done Criteria
- `MERGE-GATE.md` aprobado al 100%.

## Reporte Final Requerido
Entregar: archivos tocados, resultado de comandos de validación, confirmación visual de las 19 fotos y paso final exacto para que el usuario coloque su `.mp3` antes de hacer `git push`.