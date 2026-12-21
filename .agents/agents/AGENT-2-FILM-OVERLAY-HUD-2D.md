# AGENT-2 — Captions Legibles, HUD Ergonómico y Paridad Fallback 2D (Wave 1)

## Contexto
El usuario reporta que durante la animación de cada foto el mensaje queda demasiado abajo, dificultando leer el texto y apreciar la fotografía al mismo tiempo, y que en mensajes largos se siente apresurado. Tu carril rediseña la posición y legibilidad de `FilmOverlay`, mejora la ergonomía de `FilmHud` y sincroniza `FallbackFilm2D` con el nuevo timeline dinámico y atmósfera sutil de estrellas en CSS.

## POR VERIFICAR (Antes de editar)
1. Leer `src/features/film/FilmOverlay.tsx`, `FilmOverlay.module.css`, `FilmHud.tsx`, `FilmHud.module.css`, `FallbackFilm2D.tsx`, `FallbackFilm2D.module.css`, más `src/features/film/filmTimeline.ts` (actualizado en Wave 0) y `src/styles/tokens.css`.
2. Leer (sin editar) cómo `src/app/App.tsx` pasa props a `FilmOverlay`, `FilmHud` y `FallbackFilm2D` para mantener total compatibilidad de firma de props (cualquier prop nueva debe ser opcional).
3. Revisar si `FilmOverlay` o `FilmHud` imprimen textos como "18 fotos" o contadores invasivos en la intro.

## In Scope
- **Reubicación y diseño editorial de `FilmOverlay` (`FilmOverlay.tsx` / `FilmOverlay.module.css`):**
  - Elevar el bloque de mensaje/caption respecto al borde inferior: posicionarlo por encima del HUD con margen claro (`bottom: calc(var(--hud-height, 68px) + var(--safe-bottom, 12px) + 18px)` en mobile, y alineado armoniosamente en desktop) para que el ojo recorra foto → caption sin bajar al extremo de la pantalla.
  - Mejorar legibilidad sin tapar la foto: tarjeta/banda translúcida sutil (scrim degradado o `backdrop-filter: blur(8px)` muy ligero con fondo oscuro semitransparente), ancho máximo de `36ch–48ch`, `line-height: 1.45–1.55`, tipografía responsiva con `clamp()` y jerarquía clara entre etiqueta de etapa/título y cuerpo del mensaje.
  - Si un mensaje es largo, permitir que el contenedor se adapte suavemente (máx. 3–4 líneas limpias sin desbordar sobre la foto ni quedar cortado) con transiciones suaves de opacidad/traslación (`fade + translateY`) al cambiar de foto.
  - Eliminar cualquier texto residual que mencione "18 fotos" en aperturas o subtítulos.
- **Ergonomía de `FilmHud` (`FilmHud.tsx` / `FilmHud.module.css`):**
  - Mantener controles discretos y accesibles en la franja inferior (`Pausar/Reanudar`, `Anterior`, `Siguiente`, barra de progreso fluida sincronizada con `totalDuration` del timeline dinámico).
  - Asegurar que el usuario pueda pausar cómodamente para leer un mensaje largo y reanudar sin saltos bruscos.
  - Si el HUD muestra contador numérico tipo `X / 18` en escenas de intro/cierre, ocultarlo en intro/cierre o sustituirlo por indicador de capítulo/progreso continuo más cinematográfico.
  - Garantizar targets táctiles `>= 40px` y `padding-bottom: max(10px, env(safe-area-inset-bottom))`.
- **Paridad en `FallbackFilm2D` (`FallbackFilm2D.tsx` / `FallbackFilm2D.module.css`):**
  - Consumir el timeline dinámico de `filmTimeline.ts` para que el modo 2D / `prefers-reduced-motion` tenga exactamente el mismo ritmo cómodo de lectura.
  - Cargar imágenes desde `full/` (no `thumbs/`) con `object-fit: contain` bien encuadrado en la zona superior-central (dejando el caption debajo, sin solapar la fotografía).
  - Añadir un fondo sutil de estrellas/destellos suaves en CSS (desactivado en movimiento cuando `prefers-reduced-motion: reduce`, quedando estático y elegante).

## Out of Scope
- NO editar `src/app/App.tsx`, `TopBar`, `CinematicFilmScene.ts` ni `src/content/*`.
- NO alterar la fórmula de `filmTimeline.ts` (solo consumirla).

## Files Allowed (Escritura Exclusiva)
- `src/features/film/FilmOverlay.tsx`
- `src/features/film/FilmOverlay.module.css`
- `src/features/film/FilmHud.tsx`
- `src/features/film/FilmHud.module.css`
- `src/features/film/FallbackFilm2D.tsx`
- `src/features/film/FallbackFilm2D.module.css`

## Verification
- Comprobar visualmente en `360x800`, `390x844` y `1440x900` que:
  - El caption queda cómodamente debajo de la foto, con buena separación respecto al HUD inferior y sin cubrir el rostro/centro de la foto.
  - Los mensajes más largos se leen completos sin truncarse ni colisionar con la foto o los controles.
  - El modo `prefers-reduced-motion` / fallback 2D muestra fotos nítidas (`full/`) y captions alineados.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- `FilmOverlay` elevado, legible y visualmente conectado a la fotografía en mobile y desktop.
- `FilmHud` limpio, con controles cómodos y barra de progreso fiel al nuevo timeline dinámico.
- `FallbackFilm2D` en paridad visual, de calidad y de tiempos con el modo 3D.

## Reporte Final Requerido
Entregar: archivos modificados, ajustes de posicionamiento (mobile vs desktop), cambios de accesibilidad/HUD y riesgos o ajustes sugeridos para `App.tsx` en Wave 2.