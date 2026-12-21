# MERGE-GATE — Checklist de Integración y Salida a GitHub Pages

Antes de hacer merge a `main` y disparar `.github/workflows/deploy.yml`, verificar **todos** los criterios:

## 1. Compilación y Salud Técnica
- [ ] `npx tsc --noEmit` termina con exit code `0`.
- [ ] `npm run build` genera `dist/` limpio sin warnings críticos ni rutas rotas.
- [ ] `node scripts/verify-public-assets.mjs` pasa al 100%.
- [ ] Las rutas de assets funcionan bajo el `base` configurado en `vite.config.ts` para GitHub Pages (`/regalo/`).
- [ ] Consola del navegador libre de errores JS, errores 404 de imágenes/audio o warnings WebGL.

## 2. Verificación Funcional de Requisitos del Usuario
- [ ] **Header mobile (`360px` y `390px`):** título completamente legible sin `...` ni colisión con el botón de audio u otros controles.
- [ ] **Posición del mensaje (`FilmOverlay`):** elevado claramente sobre el HUD, cerca de la parte inferior de la fotografía, fácil de leer mientras se mira la foto y sin tapar rostros.
- [ ] **Ritmo de lectura:** los mensajes largos permanecen visibles el tiempo suficiente (~8–14s según palabras) sin sensación de apuro; el botón de pausa permite detenerse y reanudar limpiamente.
- [ ] **Calidad de imagen:** las fotos en escena 3D, fallback 2D y modal cargan `public/images/full/*.webp` con `dpr <= 2`, `SRGBColorSpace` y `anisotropy`; mejora clara de nitidez frente a la versión previa.
- [ ] **Efectos atmosféricos:** estrellas/partículas cálidas flotando en profundidad + destello/estela suave en cada transición de foto a foto, fluidas en mobile y desactivadas/suavizadas bajo `prefers-reduced-motion`.
- [ ] **Copy sin "18 fotos":** ninguna mención a "18 fotos" / "18 recuerdos" en intro, subtítulos, títulos ni carta final.

## 3. Regresión por Sección de la Experiencia
- [ ] **Escena 1 (Apertura / Escultura 35):** arranque fluido, texto limpio y legible en `360px`–`1440px`.
- [ ] **Escenas intermedias (recorrido fotográfico):** cero oclusión entre foto, caption y HUD; cero recorte lateral de fotos verticales/horizontales.
- [ ] **Escena final + Carta (`FinaleLetter`):** transición limpia, lectura cómoda en mobile, botón "Volver a ver" reinicia desde escena 1 sin fugas de memoria.
- [ ] **Galería editorial (`ChapterNav`, `EditorialGallery`, `PhotoModal`):** capítulos navegables sin overflow, modal en calidad `full/` y cierre/navegación accesibles.
- [ ] **Fallback 2D y `prefers-reduced-motion`:** experiencia completa funcional sin WebGL.

## 4. Nota de Calidad de Assets Originales
- [ ] Confirmado si el usuario cuenta con originales de mayor resolución (especialmente para `foto-14.webp` de 27 KB y `foto-06/10/12/13/16` de 72–99 KB) para correr `scripts/process-photos.mjs` antes del deploy final.