# AGENT-1 — Timeline con Presupuesto de Tiempo Fijo y Escena 3D Fluida para 22 Fotos (Wave 1)

## Contexto
Ahora el recorrido tiene **22 fotos** (con `boda 1` y `boda 2` al inicio y `foto extra` como puente intermedio) y textos más concisos. Debes redistribuir las duraciones en `filmTimeline.ts` para **eliminar las pausas largas/estancadas** manteniendo **la misma duración total actual de la animación** (sin tocar el audio), y verificar que la escena 3D (`CinematicFilmScene.ts`, `photoLayout.ts`) distribuya y encuadre limpiamente las 22 fotografías.

## POR VERIFICAR (Antes de editar)
1. Leer `src/features/film/filmTimeline.ts`, `src/scene/CinematicFilmScene.ts`, `src/utils/photoLayout.ts` y el reporte de `AGENT-0`.
2. **Medir y anotar el `totalDurationSec` exacto actual** (antes de los cambios, con 19 fotos) — ese será nuestro `TARGET_TOTAL_DURATION_SEC` objetivo para no desincronizar `public/audio/fondo.mp3`.
3. Verificar cuánto duraba cada foto antes y dónde estaban los picos más lentos (>9–10s) que provocaban sensación de espera.
4. Verificar si `CinematicFilmScene.ts` o `photoLayout.ts` tiene rangos de escenas, puentes o ángulos del anfiteatro final calculados con `19` o que puedan generar solapamiento al pasar a `22` marcos.

## In Scope
- **Redistribución de tiempo con duración total preservada (`src/features/film/filmTimeline.ts`):**
  - Mantener la apertura rápida (~4.0 s antes de la primera foto para calzar con el inicio cantado de *"Tan Enamorados"*).
  - Ajustar la curva de duración por foto para que sea fluida y sin estancamientos:
    - Piso cómodo: `~4.8s–5.2s` para fotos de texto breve.
    - Techo estricto: `~7.5s–8.2s` máximo (evitando que cualquier foto quede congelada 10–14s).
    - Reparto proporcional / normalización del presupuesto de las 22 fotos para que `totalDurationSec` final quede dentro de **`±1.0s` del `TARGET_TOTAL_DURATION_SEC` previo**.
  - Verificar que los puentes entre capítulos y el cierre final conserven transiciones naturales sin huecos vacíos largos.
- **Soporte espacial y visual impecable para 22 fotos (`CinematicFilmScene.ts`, `photoLayout.ts`):**
  - Asegurar espaciado armónico entre las 22 fotografías en el recorrido 3D y en el anfiteatro/cierre final (sin marcos encimados ni cortes laterales en `360px`–`430px`).
  - Confirmar encuadre perfecto en portrait y desktop para las 3 nuevas fotos (`boda 1` vertical, `boda 2` horizontal, `foto extra` vertical), manteniendo los rostros visibles arriba de la Safe Zone del caption.
  - Verificar que la ventana deslizante de texturas `full/` + efectos de estrellas y destellos de transición funcionen igual de fluidos con 22 fotos y sin fugas de memoria al reiniciar.

## Out of Scope
- NO tocar `public/audio/fondo.mp3` ni `src/features/audio/*`.
- NO editar `src/content/*`, `FilmOverlay`, `FilmHud`, `FallbackFilm2D`, `EditorialGallery` ni `App.tsx`.

## Files Allowed (Escritura Exclusiva)
- `src/features/film/filmTimeline.ts`
- `src/scene/CinematicFilmScene.ts`
- `src/utils/photoLayout.ts`

## Verification
- Imprimir/comparar en el reporte:
  - `totalDurationSec` antes (19 fotos) vs. después (22 fotos) → diferencia `<= 1.0s`.
  - Duración mínima, promedio y máxima por foto (confirmar que ninguna supera ~8.2s).
- Verificar en preview (`390x844` y `1440x900`) que las 22 fotos se recorren con fluidez, sin esperas muertas, y que las 3 nuevas se ven nítidas y bien encuadradas.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- Duración total prácticamente idéntica a la versión previa (audio 100% intacto y sincronizado).
- Cero fotos "estancadas": ritmo parejo y emotivo a lo largo de las 22 fotografías.
- Recorrido 3D y anfiteatro final limpios con 22 fotos.

## Reporte Final Requerido
Entregar: `totalDurationSec` antes vs. después, tabla de duraciones de las 22 fotos, ajustes hechos en la geometría/layout 3D y resultado de `tsc`.