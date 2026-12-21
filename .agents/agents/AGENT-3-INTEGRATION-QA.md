# AGENT-3 — Integración Final, Verificación de Presupuesto de Tiempo y QA (Wave 2)

## Contexto
Wave 0 y Wave 1 completaron la incorporación de las 3 nuevas fotos (`boda 1`, `boda 2`, `foto extra`), el recorte de mensajes largos y la redistribución fluida de tiempos manteniendo intacta la duración total y el audio. Tu tarea es verificar la integración completa, confirmar cero cambios en audio y aprobar `MERGE-GATE.md`.

## POR VERIFICAR (Antes de editar)
1. Leer reportes finales de `AGENT-0`, `AGENT-1` y `AGENT-2`.
2. Ejecutar `git status` / `git diff --stat` para confirmar que `public/audio/fondo.mp3` y `src/features/audio/*` NO fueron tocados.
3. Revisar `src/app/App.tsx` por si requiere algún ajuste mínimo para el nuevo total de 22 fotos.

## In Scope
- Aplicar en `src/app/App.tsx` solo los ajustes mínimos necesarios (si aplica).
- Ejecutar el ciclo completo de validación técnica y visual multi-viewport.
- Documentar los resultados de esta iteración (22 fotos + pacing fluido) en `docs/quality-audit.md`.

## Out of Scope
- NO modificar `public/audio/*`, `public/images/*`, `src/content/*` ni reescribir `CinematicFilmScene.ts` salvo bug bloqueante reportado.

## Files Allowed (Escritura Exclusiva)
- `src/app/App.tsx`
- `docs/quality-audit.md`

## Verification
1. `npx tsc --noEmit`
2. `node scripts/verify-public-assets.mjs`
3. `npm run build`
4. `npm run preview` auditando en `360x800`, `390x844` y `1440x900`:
   - `boda 1` y `boda 2` abren el recorrido tras el `35` con fluidez y nitidez.
   - `foto extra` aparece en su lugar cronológico bien encuadrada.
   - Ninguna foto se siente estancada; el flujo completo acompaña `public/audio/fondo.mp3` hasta el cierre y la carta final.
   - Cero errores de consola o 404.

## Done Criteria
- `MERGE-GATE.md` 100% en verde.

## Reporte Final Requerido
Entregar: confirmación de `totalDurationSec` antes vs. después, confirmación de que `fondo.mp3` no se modificó, resultado de comandos de build/assets y resumen de QA visual.