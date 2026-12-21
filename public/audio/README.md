# Música de fondo (opcional)

El reproductor está listo **plug-and-play** para acompañar el cortometraje con fade-in suave (`1.5 s`, y `0.7 s` al reiniciar desde `00:00`), fade-out (`0.8 s`), volumen cálido equilibrado (`0.40`), bucle continuo (`loop = true`) y desbloqueo automático en el primer toque móvil si el navegador bloquea el autoplay.

## Pista optimizada instalada

- **Archivo activo:** `public/audio/fondo.mp3` (~3.45 MB, `00:04:19`, MP3 estéreo 44.1 kHz a `112 kbps`, sin metadatos personales).
- **Nivelación y bordes:** normalizado linealmente a `-16 LUFS` (`TP <= -1.5 dBTP`), con *fade-in* de `1.2 s` al inicio y *fade-out* de `3.5 s` al cierre para un bucle suave.
- **Reinicio sincronizado:** al pulsar *Volver a vivir nuestra historia*, el audio regresa a `00:00` con un breve *fade-in* para alinear nuevamente la intro musical (`00:00–00:04`) con la escultura `35`.

## Cómo cambiar la canción (3 pasos)

1. **Coloca tu archivo MP3 en esta carpeta con el nombre exacto:**
   ```text
   public/audio/fondo.mp3
   ```
   - **Bitrate recomendado:** `128 kbps` estéreo MP3 (equilibrio ideal entre calidez sonora y carga rápida en GitHub Pages, ~2.5–3.5 MB).
   - *(Si colocas otro `.mp3` / `.m4a` / `.ogg`, el build lo detecta automáticamente, aunque `fondo.mp3` es el nombre preferido.)*

2. **Prueba en local antes de subir:**
   ```powershell
   npm run build
   npm run preview
   ```
   Abre `http://127.0.0.1:4173/regalo/` y confirma que suena con fade-in suave, que puedes pausar/silenciar sin cortes bruscos y que el botón móvil de música pulsa suavemente si el navegador bloquea el inicio automático.

3. **Publica en GitHub Pages:**
   Haz `git add public/audio/fondo.mp3`, `git commit` y `git push origin main` para que GitHub Actions despliegue la versión con música.

## Notas técnicas y de derechos

- **Sin archivo `.mp3`:** la experiencia funciona sin errores ni peticiones 404 (el control de música se oculta automáticamente).
- **Derechos de uso:** utiliza únicamente música propia, libre de regalías o con licencia de uso adecuada.
