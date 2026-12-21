# Todo lo que no cabe en una foto — 35.º aniversario

Cortometraje web conmemorativo automático en 3D construido con **Vite + React 19 + TypeScript + Three.js + GSAP** para celebrar el 35.º aniversario de los padres de Fabio, con opción final para repetir la historia o explorar las 18 fotografías manualmente.

- **Sitio publicado (GitHub Pages):** `https://fabios77.github.io/regalo/`
- **Guion y storyboard (fuente de verdad H08):** [`docs/cinematic-storyboard.md`](./docs/cinematic-storyboard.md)
- **Informe técnico y visual H08:** [`docs/H08_CINEMATIC_REDESIGN_REPORT.md`](./docs/H08_CINEMATIC_REDESIGN_REPORT.md)

## Comandos

```powershell
npm install
npm run dev              # Servidor de desarrollo
npm run photos:process   # Genera derivados WebP sin metadatos desde fotos/ (usa docs/local-only/source-map.json)
npm run photos:verify    # Verifica privacidad/metadatos de public/
npm run typecheck        # Verificación estricta de TypeScript
npm run build            # Compila producción en dist/ con base /regalo/
npm run preview          # Previsualiza el build bajo /regalo/
```

## Personalizar contenido

- **Guion de 7 escenas, tiempos, puente `32 → 35`, carta final y controles:** [`src/content/story.ts`](./src/content/story.ts)
- **Configuración general y ruta de audio:** [`src/content/anniversary.ts`](./src/content/anniversary.ts)
- **Capítulos, orden, captions, `alt` y fechas confirmadas:** [`src/content/photos.ts`](./src/content/photos.ts)
- **Música de fondo opcional:** coloca tu archivo propio o con licencia en `public/audio/fondo.mp3` (ver [`public/audio/README.md`](./public/audio/README.md)) y vuelve a ejecutar `npm run build`.

## Privacidad

- Los originales en `fotos/` y los archivos auxiliares en `docs/local-only/` están ignorados por Git.
- Publicar únicamente derivados WebP sin metadatos en `public/images/` y verificarlos con `npm run photos:verify` y `node scripts/verify-public-assets.mjs --dist`.
- GitHub Pages sirve contenido público incluso cuando el repositorio es privado.
