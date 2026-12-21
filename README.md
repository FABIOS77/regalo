# 35 años de amor, miles de recuerdos

Experiencia web conmemorativa estática construida con **Vite + React + TypeScript + Three.js + GSAP** para celebrar el 35.º aniversario de los padres de Fabio.

> Revisa [`docs/DELIVERY_REPORT.md`](./docs/DELIVERY_REPORT.md) antes del primer `git push` o despliegue en GitHub Pages.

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

- **Textos, dedicatoria, carta, firma y audio:** [`src/content/anniversary.ts`](./src/content/anniversary.ts)
- **Capítulos, orden, captions, `alt` y fechas confirmadas:** [`src/content/photos.ts`](./src/content/photos.ts)
- **Música de fondo opcional:** coloca tu archivo propio o con licencia en `public/audio/fondo.mp3` (ver [`public/audio/README.md`](./public/audio/README.md)) y vuelve a ejecutar `npm run build`.

## Privacidad

- Los originales en `fotos/` y los archivos auxiliares en `docs/local-only/` están ignorados por Git.
- Publicar únicamente derivados WebP sin metadatos en `public/images/` y verificarlos con `npm run photos:verify` y `node scripts/verify-public-assets.mjs --dist`.
- GitHub Pages sirve contenido público incluso cuando el repositorio es privado.
