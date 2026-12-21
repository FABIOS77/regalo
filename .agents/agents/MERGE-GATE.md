# MERGE-GATE — Validación Iteración 2 (19 Originales HD + Ritmo Inicial + Audio)

- [ ] `npx tsc --noEmit` pasa con exit code `0`.
- [ ] `node scripts/verify-public-assets.mjs` valida las 19 fotos (`full/` y `thumbs/`) sin errores.
- [ ] `npm run build` genera `dist/` limpio y listo para GitHub Pages (`/regalo/`).
- [ ] **Calidad de originales:** las 19 imágenes procesadas desde `fotosOriginal` se ven nítidas, con orientación EXIF correcta y sin artefactos de WhatsApp.
- [ ] **Correspondencia foto ↔ mensaje:** las fotos reemplazadas y la nueva `foto-19` tienen textos coherentes y `alt` descriptivos.
- [ ] **Ritmo de inicio:** la escena de apertura y `foto-01` avanzan más ágiles; los mensajes largos del resto siguen dando tiempo cómodo de lectura.
- [ ] **Audio:** `AudioControl` y `useAmbientAudio.ts` reproducen con fade-in/out cuando el `.mp3` está en `public/audio/`, y no lanzan errores en consola si aún falta el archivo o si el navegador bloquea autoplay.
- [ ] **Sin regresiones móviles:** header sin `...` en `360px` y `390px`, caption elevado sobre el HUD y estrellas/transiciones fluidas.