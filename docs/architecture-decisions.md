# Decisiones de arquitectura — «35 años de amor, miles de recuerdos»

Registro breve de las decisiones técnicas tomadas para mantener el proyecto simple, accesible, rápido y seguro para GitHub Pages.

## AD-01 — Stack estático y dependencias mínimas
- **Decisión:** Vite 8 + React 19 + TypeScript + Three.js (`0.187.0`, alineado con `@types/three@0.187.0`) + GSAP (`3.15.1`) + Lucide icons (`1.94.0`) + fuentes locales `@fontsource/cormorant-garamond` y `@fontsource/plus-jakarta-sans`.
- **Motivo:** cero backend, cero analítica, cero CDN externos de fuentes (mayor privacidad y fiabilidad bajo `/regalo/`). Evitamos React Three Fiber / Drei / Tailwind para mantener control explícito sobre el ciclo de vida WebGL, el peso del bundle y los design tokens CSS.
- **Desarrollo:** `sharp` (`0.35.6`) exclusivamente en script local (`scripts/process-photos.mjs`) para generar derivados WebP optimizados sin metadatos a partir de `fotos/`.

## AD-02 — Separación de responsabilidades
- `src/content/`: datos 100 % editables (`anniversary.ts`, `photos.ts`). Cambiar dedicatoria, captions, orden, capítulos o ruta de audio no requiere tocar la escena 3D ni los componentes visuales.
- `src/scene/`: motor Three.js aislado (`MemoryConstellationScene.ts`) con carga progresiva de texturas, `MeshBasicMaterial` para fidelidad cromática fotográfica, limpieza exhaustiva (`dispose` de texturas, geometrías, materiales y renderer), pausa con `visibilitychange` y detección de fallo / pérdida de contexto WebGL.
- `src/features/`: módulos independientes por etapa (`intro/`, `memories/`, `audio/`, `finale/`).
- `src/components/`: primitivos compartidos accesibles (`ErrorBoundary`, iconos de navegación).
- `src/styles/`: tokens CSS (`tokens.css`) y estilos globales (`global.css`), más CSS Modules por componente/feature para evitar colisiones.
- `src/utils/`: helpers puros (`assets.ts`, `webgl.ts`, `photoFilters.ts`).

## AD-03 — Estrategia de carga progresiva y proporciones reales
- Cada foto tiene dos derivados WebP sin metadatos en `public/images/`:
  - `thumbs/foto-XX.webp` (lado mayor máx. `480 px`): para tarjetas lejanas en 3D y rejilla de galería 2D.
  - `full/foto-XX.webp` (lado mayor máx. `1440 px`, sin sobre-escalado): cargado bajo demanda solo para la tarjeta protagonista en foco (en escritorio) y el visor modal.
- En la escena 3D, cada marco usa la proporción real (`width / height`) de su imagen con topes (`2.95 u` ancho para panorámicas `2.167`, `2.50 u` alto para ultravertical `0.462` y escala `0.8x` para `foto-14` `480×360`).

## AD-04 — Accesibilidad y fallback 2D de primera clase
- El `<canvas>` WebGL lleva `aria-hidden="true"` y toda la navegación vive en HTML semántico con soporte completo de teclado, lectores de pantalla y objetivos táctiles `≥ 44 px`.
- Un alternador visible permite elegir entre **Constelación** (3D) y **Galería** (2D). Si WebGL no está disponible, falla al crearse o ocurre `webglcontextlost`, la app cambia automáticamente a **Galería** con un aviso discreto.
- Si el sistema reporta `prefers-reduced-motion: reduce`, el movimiento orbital y las partículas se detienen y las transiciones se limitan a fundidos breves (`≤ 180 ms`).

## AD-05 — Audio opcional sin autoplay y seguro ante ausencia
- La ruta `public/audio/fondo.mp3` se resuelve con `import.meta.env.BASE_URL` (`/regalo/audio/fondo.mp3`).
- Al iniciar, se comprueba mediante `HEAD` (silenciando errores de red si falta con `fetch`) o carga condicional; si no existe un archivo de audio reproducible (`audio/*`), el control de música se oculta sin romper ni mostrar alertas.
- Nunca se llama `audio.play()` antes de un gesto explícito del usuario (`Entrar con música` o botón de reproducir).

## AD-06 — Privacidad de fotografías y preparación para GitHub Pages
- Los originales en `fotos/` permanecen intactos y fuera de Git (`.gitignore` incluye `/fotos/` y `/docs/local-only/`).
- En el derivado público de `foto-10` se difumina **únicamente** la matrícula vehicular de un automóvil estacionado ajeno mediante `scripts/process-photos.mjs` (configurable con un booleano si Fabio desea revertirlo). El original permanece intacto.
- `scripts/process-photos.mjs` lee la lista de archivos originales desde `docs/local-only/source-map.json` (ignorado por Git) para no versionar nombres de transferencia de WhatsApp.
- `scripts/verify-public-assets.mjs` verifica automáticamente en local y en CI (tanto `public/` como `dist/`) que no existan archivos originales de WhatsApp, dumps EXIF/JSON, cadenas filtradas ni metadatos incrustados (`EXIF`, `XMP `, `ICCP`) en imágenes WebP.
- `vite.config.ts` usa `base: '/regalo/'` y `.github/workflows/deploy.yml` despliega mediante acciones oficiales de GitHub Pages con permisos mínimos. **No se hace `git push` hasta que Fabio revise y apruebe `docs/DELIVERY_REPORT.md`.**
