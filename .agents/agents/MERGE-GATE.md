# MERGE-GATE — Validación Iteración 3 (22 Fotos + Fluidez sin Cambiar Audio ni Duración)

- [ ] `git status` confirma que `public/audio/fondo.mp3` y `src/features/audio/*` **no fueron modificados**.
- [ ] `npx tsc --noEmit` pasa con exit code `0`.
- [ ] `node scripts/verify-public-assets.mjs` valida las **22 fotos** (`full/` y `thumbs/`) sin errores.
- [ ] `npm run build` genera `dist/` limpio listo para GitHub Pages (`/regalo/`).
- [ ] **Presupuesto de tiempo preservado:** `totalDurationSec` final difiere en `<= 1.0s` respecto a la versión previa de 19 fotos.
- [ ] **Ritmo sin estancamientos:** ninguna foto supera ~8.2s ni deja pausas incómodas tras terminar de leer su caption.
- [ ] **Las 3 nuevas fotos (`boda 1`, `boda 2`, `foto extra`):** se ven nítidas, con orientación EXIF correcta, sin recortes de rostro en `360px`/`390px`/desktop y en su lugar cronológico coherente.
- [ ] **Mensajes recortados:** mantienen tono cálido y emotivo, legibles en 1–2 líneas sin tapar las fotos ni mencionar conteos de fotos.
- [ ] **Paridad completa:** recorrido 3D, anfiteatro final, Fallback 2D, `EditorialGallery`, `ChapterNav` y `PhotoModal` cubren las 22 fotos sin huecos ni regresiones.