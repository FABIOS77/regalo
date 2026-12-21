# AGENT-1 — Aceleración de Apertura / Primera Foto y Escena 3D Dinámica (Wave 1)

## Contexto
El usuario probó la versión anterior y le gustó el ritmo general, pero sintió lenta la primera parte y la primera fotografía (`foto-01`). Además, Wave 0 actualizó el catálogo a 19 fotos. Debes darle más dinamismo al arranque y garantizar que el timeline y la escena 3D funcionen limpiamente con 19 fotos (sin constantes `18` hardcodeadas).

## POR VERIFICAR (Antes de editar)
1. Leer `src/features/film/filmTimeline.ts`, `src/scene/CinematicFilmScene.ts`, `src/utils/photoLayout.ts` y el reporte de Wave 0 (`src/content/photos.ts`).
2. Identificar cuánto dura hoy:
   - La escena 1 (apertura / escultura `35`).
   - La transición de cámara desde apertura hacia `foto-01`.
   - La permanencia de `foto-01`.
3. Buscar cualquier constante `18`, índices fijos de capítulos/puentes o longitudes fijas de arreglos en `filmTimeline.ts`, `CinematicFilmScene.ts` y `photoLayout.ts` que pudieran romper o dejar fuera a `foto-19`.

## In Scope
- **Agilizar la primera parte (`filmTimeline.ts` + `CinematicFilmScene.ts`):**
  - Acortar la escena de apertura / escultura `35` y el trayecto inicial de cámara hacia `foto-01` en aproximadamente **25%–35%** para que la experiencia enganche rápido sin sentirse abrupta.
  - Hacer ligeramente más ágil la duración de `foto-01` (reducir ~1.5s–2.5s respecto a su tiempo actual o bajar su tiempo de respiración inicial si su texto es breve, manteniendo siempre margen cómodo para leer el texto completo de `foto-01`).
  - Conservar el ritmo pausado y dinámico basado en palabras para las fotos siguientes con textos largos.
- **Soporte fluido para 19 fotos (`filmTimeline.ts`, `CinematicFilmScene.ts`, `photoLayout.ts`):**
  - Asegurar que todas las posiciones 3D, arcos/anfiteatro final, curvas de cámara, precarga de texturas `full/` y efectos de estrellas/transición cubran las `photos.length` (19) fotografías sin huecos ni colisiones espaciales.

## Out of Scope
- NO editar `src/content/photos.ts`, `AudioControl`, `useAmbientAudio.ts`, `App.tsx` ni `public/images/*`.
- NO degradar la configuración de nitidez WebGL lograda previamente (`full/`, `dpr <= 2`, `anisotropy`, `SRGBColorSpace`).

## Files Allowed (Escritura Exclusiva)
- `src/features/film/filmTimeline.ts`
- `src/scene/CinematicFilmScene.ts`
- `src/utils/photoLayout.ts`

## Verification
- Comparar duración antes vs. después de la apertura y `foto-01`.
- Comprobar en navegador (390x844 y 1440x900) que:
  - El arranque llega a `foto-01` con buen ritmo y `foto-01` transiciona a `foto-02` sin sentirse estancada.
  - Las 19 fotos aparecen completas en orden, incluida `foto-19`, y el cierre/anfiteatro se arma correctamente con las 19.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- Primera parte y `foto-01` notablemente más ágiles manteniendo elegancia cinematográfica.
- Cero referencias hardcodeadas a 18 fotos en timeline y escena 3D; `foto-19` integrada en recorrido y cierre.

## Reporte Final Requerido
Entregar: tiempos exactos antes vs. después (apertura, transición a `foto-01`, `foto-01`, total del film), confirmación de soporte para 19 fotos y riesgos pendientes.