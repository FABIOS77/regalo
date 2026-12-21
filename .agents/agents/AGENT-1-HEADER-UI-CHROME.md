# AGENT-1 — Header Mobile sin Truncamiento, AudioControl y Tokens de Layout (Wave 1)

## Contexto
En dispositivos móviles (`360px`–`430px`), el header (`TopBar`) se corta con `...` por falta de espacio horizontal. Además, toda la app necesita variables CSS consistentes para zonas seguras (`100dvh`, `safe-area-inset`, altura real de TopBar y HUD) que usarán el overlay de captions y la escena 3D.

## POR VERIFICAR (Antes de editar)
1. Leer `src/components/TopBar.tsx`, `src/components/TopBar.module.css`, `src/features/audio/AudioControl.tsx`, `src/features/audio/AudioControl.module.css`, `src/styles/tokens.css`, `src/styles/global.css`.
2. Verificar qué props recibe `TopBar` desde `src/app/App.tsx` (solo lectura de `App.tsx`) para **NO romper la interfaz actual de props** (si agregas props opcionales, deben tener defaults seguros).
3. Verificar qué texto se renderiza hoy en el título del header y qué controles compiten en la misma fila horizontal (audio, botones de navegación, indicador de escena, etc.).

## In Scope
- **Corregir truncamiento `...` en mobile (`TopBar.tsx` / `TopBar.module.css`):**
  - Eliminar el corte feo en `...` en pantallas de `360px` a `430px`.
  - Implementar estrategia responsiva limpia:
    - En `< 480px`: mostrar versión corta y elegante del título (desde `anniversary.ts` si Wave 0 la exportó, o renderizado responsivo con título breve + subtítulo discreto / `clamp()` tipográfico) que quepa holgadamente junto a los botones sin truncarse.
    - En `>= 640px`: mostrar título completo sin cortes.
  - Garantizar `padding-top: max(10px, env(safe-area-inset-top))`, fondo translúcido sutil / gradiente superior que mantenga contraste sobre cualquier foto sin crear una barra pesada.
- **Compactar `AudioControl` en mobile (`AudioControl.tsx` / `AudioControl.module.css`):**
  - En `< 480px`, ocultar etiqueta de texto larga del botón de audio (manteniendo `aria-label` y `title` accesibles) y dejar ícono claro con área táctil mínima de `40px x 40px` (`44px` ideal).
  - En `>= 640px`, mostrar ícono + etiqueta corta.
- **Tokens globales y viewport móvil (`tokens.css` / `global.css`):**
  - Definir variables del contrato de Safe Zones: `--safe-top`, `--safe-bottom`, `--topbar-height`, `--hud-height`.
  - Asegurar uso de `100dvh` con fallback `100vh` donde se fije la altura de pantalla completa, evitando scroll horizontal accidental (`overflow-x: clip`).

## Out of Scope
- NO editar `src/app/App.tsx`.
- NO editar `FilmOverlay`, `FilmHud`, `CinematicFilmScene.ts` ni `src/content/*`.
- NO modificar la lógica interna de Web Audio en `src/features/audio/useAmbientAudio.ts`.

## Files Allowed (Escritura Exclusiva)
- `src/components/TopBar.tsx`
- `src/components/TopBar.module.css`
- `src/features/audio/AudioControl.tsx`
- `src/features/audio/AudioControl.module.css`
- `src/styles/tokens.css`
- `src/styles/global.css`

## Verification
- Verificar en DevTools / Playwright (o preview local) en viewports `360x800`, `390x844`, `430x932`, `768x1024` y `1440x900`:
  - Cero puntos suspensivos (`...`) visibles en el header.
  - Cero overflow horizontal (`document.documentElement.scrollWidth <= window.innerWidth`).
  - Contraste legible y controles clicables sin solaparse.
- Ejecutar typecheck (`npx tsc --noEmit`).

## Done Criteria
- Header 100% legible y equilibrado desde `360px` en adelante, sin truncamientos ni choques entre título y botones.
- Variables CSS de Safe Zones declaradas en `tokens.css` listas para ser consumidas por el resto de módulos.
- Props de `TopBar` y `AudioControl` compatibles con `App.tsx`.

## Reporte Final Requerido
Entregar: archivos tocados, breakpoints aplicados, variables CSS añadidas y resultado de verificación en `360px` / `390px` / desktop.