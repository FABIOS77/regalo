# AGENT-5 — Integración en `App.tsx`, Verificación Multi-Viewport y QA Final (Wave 2)

## Contexto
Todos los carriles de Wave 0 y Wave 1 han concluido. Tu responsabilidad es integrar cualquier conexión pendiente en `src/app/App.tsx` y `src/app/App.module.css`, verificar que los 4 carriles trabajen en armonía (sin solapamientos visuales entre `TopBar`, foto 3D/2D, `FilmOverlay` y `FilmHud`), ejecutar todas las comprobaciones de compilación y registrar el resultado final de QA.

## POR VERIFICAR (Antes de editar)
1. Leer los reportes finales de `AGENT-0`, `AGENT-1`, `AGENT-2`, `AGENT-3` y `AGENT-4`.
2. Leer `src/app/App.tsx`, `src/app/App.module.css`, `package.json`, `vite.config.ts` y `.github/workflows/deploy.yml`.
3. Confirmar si alguna prop opcional nueva de `TopBar`, `FilmOverlay`, `FilmHud`, `CinematicCanvas` o `FallbackFilm2D` necesita conectarse en `App.tsx` (por ejemplo: pasar `shortTitle`, duración dinámica total, o estado de pausa/transición).

## In Scope
- Conectar en `src/app/App.tsx` y `src/app/App.module.css` el contrato final entre `TopBar`, `CinematicCanvas`, `FallbackFilm2D`, `FilmOverlay`, `FilmHud`, `FinaleLetter` y `EditorialGallery`.
- Confirmar que el estado de reproducción (`play/pause`, `prev/next`, `seek`, `restart`) funciona de forma idéntica con el nuevo timeline dinámico tanto en 3D como en 2D.
- Eliminar cualquier texto en `App.tsx` que mencione "18 fotos" (si existiera).
- Ejecutar pruebas de build, typecheck, verificación de assets y QA visual de extremo a extremo.
- Actualizar `docs/quality-audit.md` con una sección breve de verificación de esta iteración.

## Out of Scope
- NO reescribir la arquitectura de los carriles de Wave 1; si detectas un bug puntual en otro archivo, repórtalo con exactitud o corrígelo solo como hotfix mínimo documentado tras validar `MERGE-GATE.md`.

## Files Allowed (Escritura Exclusiva)
- `src/app/App.tsx`
- `src/app/App.module.css`
- `docs/quality-audit.md`

## Verification
Ejecutar cada comando (confirmar nombres exactos en `package.json`, `POR VERIFICAR`):
1. `npx tsc --noEmit`
2. `npm run lint` (si existe en `package.json`)
3. `node scripts/verify-public-assets.mjs`
4. `npm run build`
5. `npm run preview` + auditoría visual en:
   - Mobile pequeño: `360x800`
   - Mobile estándar: `390x844`
   - Tablet: `768x1024`
   - Desktop: `1440x900`
   - Modo `prefers-reduced-motion: reduce`
   - Fallback 2D sin WebGL

## Done Criteria
- `MERGE-GATE.md` aprobado al 100%.
- Cero errores de TypeScript, build o consola en runtime.
- Todos los puntos pedidos por el usuario verificados en vivo sobre el build de producción.

## Reporte Final Requerido
Entregar: archivos tocados, resultado de cada comando de build/QA, matriz de verificación por viewport y cualquier acción manual recomendada para el usuario (como re-exportar fotos desde originales si desea aún más nitidez en `foto-14.webp`, etc.).