# Música de fondo (opcional)

Coloca aquí tu archivo de audio local con el nombre:

```text
public/audio/fondo.mp3
```

## Notas importantes

- **La película funciona sin errores aunque no exista `fondo.mp3`.** Si no hay pista disponible, el reproductor se oculta sin generar solicitudes 404 ni interrumpir el cortometraje.
- **Inicio con manejo seguro de autoplay:** al abrir la página la secuencia visual comienza automáticamente y, si existe pista local, intenta reproducirse suavemente. Si el navegador bloquea el autoplay, la película continúa en silencio y aparece un control discreto (`Activar música`) sin mensajes de error técnico.
- **Cómo cambiar la pista:** reemplaza `public/audio/fondo.mp3` por otro MP3 (o actualiza `audio.src` en `src/content/anniversary.ts` si usas `.m4a`, `.ogg` o `.wav`) y vuelve a ejecutar `npm run build`.
- **Derechos de uso:** utiliza únicamente música propia, libre de regalías o con licencia de uso.
