# 00-MASTER-PLAN — Pulido UI, Ritmo, Calidad de Imagen y Efectos 3D (35 Aniversario)

## 1. Objetivo
Corregir problemas de usabilidad móvil, legibilidad de captions, velocidad de lectura, nitidez fotográfica y copy narrativo en `fabios77/regalo`, y enriquecer la atmósfera visual con estrellas flotantes y transiciones lumínicas entre fotografías sin romper el rendimiento ni el despliegue en GitHub Pages.

## 2. Arquitectura y Convenciones Base
- **Stack:** Vite + React + TypeScript + CSS Modules + Three.js (`src/scene/CinematicFilmScene.ts`).
- **Guías internas del repositorio (lectura obligatoria antes de editar):**
  - `AGENTS.md`
  - `.agents/skills/frontend-visual-design/SKILL.md`
  - `.agents/skills/immersive-threejs/SKILL.md`
  - `.agents/skills/cinematic-storytelling/SKILL.md`
  - `.agents/skills/anniversary-storytelling/SKILL.md`
  - `.agents/skills/accessibility-performance/SKILL.md`
  - `.agents/skills/github-pages-release/SKILL.md`
- **Scripts de build/validación:** `POR VERIFICAR` en `package.json` (esperados: `dev`, `build`, `lint`/`typecheck`, verificación de assets).

## 3. Contratos Compartidos (Definidos en Wave 0, Consumidos en Wave 1 y 2)

### 3.1 Contrato de Safe Zones del Viewport (CSS Custom Properties en `src/styles/tokens.css`)
Todos los carriles visuales (Header, Overlay, HUD, Escena 3D y Fallback 2D) deben alinearse a las mismas zonas verticales usando `100dvh`:
- `--safe-top`: `max(12px, env(safe-area-inset-top))`
- `--topbar-height-mobile`: `56px` / `--topbar-height-desktop`: `64px`
- `--hud-height-mobile`: `64px` / `--hud-height-desktop`: `68px`
- `--safe-bottom`: `max(12px, env(safe-area-inset-bottom))`
- **Distribución vertical en Mobile Portrait (`< 640px`):**
  - **0% – 10%:** `TopBar` limpio, sin truncamiento `...`.
  - **12% – 60%:** Zona reservada para la fotografía (en 3D se desplaza el encuadre ligeramente hacia arriba en portrait; en 2D el contenedor de imagen ocupa este bloque).
  - **61% – 84%:** Zona del mensaje/caption (`FilmOverlay`), justo debajo de la foto, nunca pegada al fondo ni tapando el rostro/sujeto de la foto.
  - **86% – 100%:** `FilmHud` compacto con controles de pausa, anterior/siguiente y progreso.

### 3.2 Contrato de Ritmo Dinámico (`src/features/film/filmTimeline.ts` + `src/content/types.ts`)
- Ninguna foto debe tener una duración rígida que corte la lectura de mensajes largos.
- Fórmula base obligatoria por foto/escena con texto:
  ```ts
  // Referencia de contrato (ajustar a tipos reales en Wave 0)
  // readingSpeedWps = 2.3 palabras/seg (ritmo pausado y emotivo para padres)
  // visualBreathSec = 2.6 s (tiempo para mirar la foto + entrada/salida)
  // durationSec = clamp(visualBreathSec + wordCount / 2.3, minSec = 6.0, maxSec = 14.0)