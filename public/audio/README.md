# Música de fondo (opcional)

Coloca aquí tu archivo de audio local con el nombre:

```text
public/audio/fondo.mp3
```

## Notas importantes

- **La aplicación funciona sin errores aunque no exista `fondo.mp3`.** Si no hay pista disponible, el reproductor se oculta o muestra un estado discreto sin interrumpir la experiencia.
- **No hay autoplay forzado:** la música solo intenta reproducirse después de que la persona hace clic en `Abrir nuestro regalo` o en el botón de reproducir.
- **Cómo cambiar la pista:** reemplaza `public/audio/fondo.mp3` por otro MP3 (o actualiza `audioConfig.src` en `src/content/anniversary.ts` si usas `.m4a`, `.ogg` o `.wav`).
- **Derechos de uso:** utiliza únicamente música propia, libre de regalías o con licencia de uso.
