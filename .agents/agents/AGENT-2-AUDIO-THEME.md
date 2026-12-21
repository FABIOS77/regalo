# AGENT-2 — Preparación e Integración de Música Nostálgica (Wave 1)

## Contexto
El usuario quiere acompañar la animación con una canción nostálgica acorde al 35.º aniversario. Debes auditar el subsistema de audio actual (`useAmbientAudio.ts`, `AudioControl.tsx`, `public/audio/README.md`) y dejarlo listo con comportamiento cinematográfico impecable para la pista `.mp3` que el usuario coloque en `public/audio/`.

## POR VERIFICAR (Antes de editar)
1. Leer `public/audio/README.md`, `src/features/audio/useAmbientAudio.ts`, `src/features/audio/AudioControl.tsx` y `src/features/audio/AudioControl.module.css`.
2. Verificar qué mecanismo usa hoy `useAmbientAudio.ts` (audio HTML5 `<audio>`, Web Audio API sintetizado como fallback, o ambos) y qué nombre de archivo exacto busca en `public/audio/`.
3. Verificar qué props recibe `AudioControl` desde `src/app/App.tsx` (solo lectura de `App.tsx`) para mantener 100% compatibilidad.

## In Scope
- **Soporte robusto para pista `.mp3` en `public/audio/` (`useAmbientAudio.ts`):**
  - Asegurar carga mediante ruta relativa compatible con GitHub Pages (`import.meta.env.BASE_URL` / `src/utils/assets.ts`), ej. `audio/anniversary-theme.mp3` (respetar el nombre ya definido en `public/audio/README.md` si existe uno).
  - Implementar **fade-in suave (~1.5s)** al iniciar/reanudar y **fade-out suave (~0.8s)** al silenciar/pausar, con volumen máximo cálido (`0.40`, configurable) para no opacar la experiencia emocional.
  - Configurar `loop = true` sin cortes bruscos y `preload = "metadata"` para no retrasar el primer render de la página.
  - **Autoplay inteligente + fallback elegante:**
    - Intentar iniciar tras la primera interacción del usuario si el navegador bloqueó el autoplay inicial, sin arrojar `NotAllowedError` no capturado en consola.
    - Si el archivo `.mp3` aún no existe en `public/audio/` (404), caer limpiamente al audio ambiental existente (si existe) o quedar en silencio controlado sin errores en consola.
- **UX de `AudioControl` (`AudioControl.tsx` / `.module.css`):**
  - Mantener el diseño compacto móvil logrado en la iteración anterior (sin causar overflow en `TopBar`).
  - Añadir un pulso visual muy discreto cuando la música está lista pero en silencio por política de autoplay móvil, invitando a tocar para activar el sonido.
- **Documentar en `public/audio/README.md`:**
  - Instrucciones claras de 3 pasos para que el usuario coloque su `.mp3` elegido (nombre exacto de archivo, bitrate recomendado `128 kbps` para GitHub Pages y prueba local).

## Out of Scope
- NO descargar archivos con derechos de autor desde internet.
- NO editar `src/app/App.tsx`, `TopBar`, `CinematicFilmScene.ts` ni `src/content/*`.

## Files Allowed (Escritura Exclusiva)
- `public/audio/README.md`
- `src/features/audio/useAmbientAudio.ts`
- `src/features/audio/AudioControl.tsx`
- `src/features/audio/AudioControl.module.css`

## Verification
- Probar estado sin archivo `.mp3` presente: cero errores no manejados en consola.
- Probar estado con un `.mp3` de prueba (o mock) en `public/audio/`: verificar *fade-in*, pausa/silencio con *fade-out*, loop y compatibilidad en viewport `360px`–`1440px`.
- Ejecutar `npx tsc --noEmit`.

## Done Criteria
- Subsistema de audio listo plug-and-play para el `.mp3` elegido, con *fade-in/out*, manejo limpio de autoplay móvil y guía clara en `public/audio/README.md`.

## Reporte Final Requerido
Entregar: nombre exacto de archivo `.mp3` que el usuario debe pegar en `public/audio/`, cambios aplicados en `useAmbientAudio.ts` y `AudioControl`, y pruebas realizadas.