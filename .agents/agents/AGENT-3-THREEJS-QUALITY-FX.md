# AGENT-3 — Motor Three.js: Nitidez Fotográfica, Encuadre Safe-Zone y Estrellas/Transiciones (Wave 1)

## Contexto
Tu carril es el corazón visual 3D (`src/scene/CinematicFilmScene.ts`). Debes resolver tres puntos críticos reportados por el usuario:
1. Mejorar al máximo la calidad percibida de las fotografías en la animación 3D.
2. Ajustar el encuadre vertical de las fotos (especialmente en mobile portrait) para que la fotografía respire en la zona centro-superior y no choque con el mensaje (`FilmOverlay`) debajo.
3. Añadir más magia visual: estrellas/partículas cálidas flotando constantemente en profundidad y efectos de destello/estela estelar al transicionar de foto en foto, sincronizados con el nuevo timeline dinámico de Wave 0.

## POR VERIFICAR (Antes de editar)
1. Leer `src/scene/CinematicFilmScene.ts`, `src/scene/sculpture35.ts`, `src/scene/CinematicCanvas.tsx`, `src/scene/CinematicCanvas.module.css`, `src/utils/photoLayout.ts`, `src/utils/assets.ts` y `.agents/skills/immersive-threejs/SKILL.md`.
2. **Diagnóstico obligatorio de calidad de imagen:** comprobar exactamente qué ruta de imagen carga `CinematicFilmScene.ts` (`thumbs/` vs `full/`), qué `renderer.setPixelRatio(...)` aplica, qué `anisotropy`, `minFilter`, `magFilter`, `generateMipmaps` y `colorSpace` usa en `THREE.Texture`, y si hay post-procesado o compresión de resolución en el canvas.
3. Verificar cómo `CinematicFilmScene.ts` lee el timeline de `src/features/film/filmTimeline.ts` (actualizado en Wave 0) y qué callbacks/props expone `CinematicCanvas.tsx` a `App.tsx` (mantener firma compatible).

## In Scope
- **Máxima nitidez fotográfica en WebGL (`CinematicFilmScene.ts`, `assets.ts`):**
  - Cargar texturas de `public/images/full/foto-XX.webp` para la foto activa y una ventana deslizante de vecinas (`index - 1` a `index + 2`), usando `thumbs/` únicamente como placeholder instantáneo si la textura `full/` aún está descargando, haciendo swap suave apenas cargue `full/`.
  - Configurar `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` (nunca forzar `1` en pantallas Retina/móviles modernos salvo fallback extremo).
  - En cada textura de foto:
    - `texture.colorSpace = THREE.SRGBColorSpace`
    - `texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)` (o máximo soportado)
    - `texture.minFilter = THREE.LinearMipmapLinearFilter` y `texture.magFilter = THREE.LinearFilter` (verificar si `generateMipmaps = true` mejora el aliasing al alejarse sin emborronar al acercarse).
    - Verificar que el material de la foto (`MeshBasicMaterial` o `ShaderMaterial`/`MeshStandardMaterial`) no lave el contraste ni aplique niebla excesiva (`fog: false` sobre el plano de la foto activa cuando está en primer plano).
- **Encuadre Safe-Zone para foto + caption (`CinematicFilmScene.ts`, `photoLayout.ts`):**
  - En viewports portrait (`aspect < 0.85`), elevar ligeramente la posición proyectada de la foto en foco (ej. desplazar target de cámara hacia abajo en Y o elevar el plano activo en Y de forma proporcional al `fov` y `aspect`) para que la foto quede centrada en el bloque superior (`12%–60%` de pantalla) y el caption de `FilmOverlay` quede justo debajo sin taparla.
  - Asegurar que ninguna foto horizontal ni vertical se recorte lateralmente en `360px` de ancho.
- **Sincronización con Timeline Dinámico (`CinematicFilmScene.ts`):**
  - Consumir los tiempos dinámicos por foto de `filmTimeline.ts` para las curvas de cámara, entrada, permanencia (ken burns / flotación suave) y salida de cada fotografía.
- **Estrellas flotantes y efectos de transición entre fotos (`CinematicFilmScene.ts`, `sculpture35.ts`):**
  - Crear/enriquecer un sistema de **estrellas y polvo dorado flotante** (`THREE.Points` con textura radial generada en canvas offscreen —sin assets externos— en tonos cálidos marfil/dorado/champán, opacidad suave y parpadeo orgánico en shader o loop eficiente).
  - Implementar un **efecto de transición entre fotos** al cambiar de fotografía activa: ráfaga sutil de destellos/estrellas que acompaña el movimiento de cámara (starlight drift / shimmer) + halo cálido respirando detrás del marco activo, elegante y romántico (sin saturar ni distraer de los rostros).
  - Respetar presupuesto de rendimiento: detectar mobile/pantalla pequeña y escalar el conteo de partículas (ej. ~220–350 en mobile, ~500–700 en desktop), liberar correctamente geometrías/materiales/texturas en `dispose()`.

## Out of Scope
- NO editar `src/app/App.tsx`, `TopBar`, `FilmOverlay`, `FilmHud`, `FallbackFilm2D`, `src/content/*` ni `scripts/*`.
- NO instalar nuevas librerías pesadas en `package.json` (trabajar con Three.js ya instalado).

## Files Allowed (Escritura Exclusiva)
- `src/scene/CinematicFilmScene.ts`
- `src/scene/sculpture35.ts`
- `src/scene/CinematicCanvas.tsx`
- `src/scene/CinematicCanvas.module.css`
- `src/utils/photoLayout.ts`
- `src/utils/assets.ts`

## Verification
- Verificar en runtime que las peticiones de red cargan `public/images/full/foto-*.webp` durante el recorrido y que las fotos se ven visiblemente más nítidas en mobile y desktop.
- Verificar FPS estables, cero memory leaks al reiniciar la animación (`dispose` limpio) y cero errores WebGL en consola.
- Confirmar que en `360x800` y `390x844` la foto activa queda centrada en la zona superior-media sin quedar tapada por `FilmOverlay` ni cortada lateralmente.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- Fotos renderizadas con `full/` + `SRGBColorSpace` + `anisotropy` + `dpr <= 2`.
- Encuadre portrait coordinado con la Safe Zone del caption.
- Estrellas flotantes en profundidad + destellos suaves en cada transición de foto funcionando con fluidez.
- Sincronización total con las duraciones dinámicas de `filmTimeline.ts`.

## Reporte Final Requerido
Entregar: causa raíz exacta detectada de la baja calidad de imagen en el código previo, cambios realizados en Three.js, conteo de partículas (mobile vs desktop), consumo de memoria/dispose y cualquier ajuste sugerido para Wave 2.