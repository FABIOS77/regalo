# Brief del producto

## Propósito
Crear un regalo digital por el 35.º aniversario de los padres de Fabio. La web debe sentirse íntima, elegante y especial, no como una galería genérica.

## Concepto (actualizado en H08)
**Todo lo que no cabe en una foto.** Cortometraje web conmemorativo automático de ~95 segundos en 3D (7 escenas que integran las 18 fotografías, escultura `35`, música opcional y cierre con carta editable), con opción final para repetir o explorar manualmente la galería editorial. Ver fuente de verdad en `docs/cinematic-storyboard.md`.

## Material disponible
- Aproximadamente 18 fotos dentro de `fotos/` o `regalo/fotos/`.
- El usuario conoce registros de 2023 y 2025, sin haber identificado cada archivo.
- Los timestamps de WhatsApp/transferencia mostrados en el explorador no representan necesariamente la fecha de captura.
- Temas visuales preliminares: pareja, viajes, playas, turismo y reuniones/comidas familiares. Deben verificarse mirando cada imagen.

## Plataforma
- Sitio estático Vite + React + TypeScript.
- Three.js para la escena 3D y GSAP para secuencias de movimiento.
- GitHub Pages: `https://FABIOS77.github.io/regalo/` (URL esperada; confirmar cuenta y publicación).
- Vite `base: '/regalo/'`.

## Principios no negociables
1. No inventar cronología, nombres, eventos o anécdotas.
2. No modificar originales.
3. No publicar metadatos EXIF/GPS.
4. Mantener texto, fotos y audio configurables sin tocar la escena 3D.
5. Intentar reproducción de audio suavemente al iniciar; si el navegador la bloquea o falta la pista, continuar la película sin errores y mostrar un control discreto para activarla.
6. No publicar ni hacer push sin aprobación explícita después de revisar la privacidad.
