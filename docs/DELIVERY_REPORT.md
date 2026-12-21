# Informe de entrega y privacidad — «35 años de amor, miles de recuerdos»

> Estado: **Aplicación compilada, auditada en código y lista para revisión de privacidad de Fabio.**  
> **NO se ha inicializado Git, NO se ha hecho `git push` y NO se ha publicado nada todavía.**  
> Repositorio destino esperado: `https://github.com/FABIOS77/regalo` (`https://FABIOS77.github.io/regalo/`).

---

## 1. Resumen del concepto implementado

Se implementó **«Constelación de papel y luz»**, una experiencia web conmemorativa estática, íntima y editorial por el 35.º aniversario de los padres de Fabio:

- **Portada / Invitación (`IntroScreen`):** composición asimétrica con dedicatoria `Para mamá y papá`, titular serif `35 años de amor, miles de recuerdos`, fotografía protagonista `foto-03` enmarcada en grafito con filete champagne tenue, botón `Abrir nuestro regalo` y acceso opcional `Entrar con música` (solo visible si existe pista local en `public/audio/`).
- **Universo de recuerdos 3D (`MemoryConstellationScene`):** escena Three.js real con las 18 fotografías suspendidas en un anfiteatro elíptico sereno, iluminación cálida limitada a los biseles, `MeshBasicMaterial` en las fotos para preservar tonos de piel/cielos reales, partículas ambientales acotadas (`160` escritorio / `80` móvil), una única foto protagonista en foco y transiciones suaves con GSAP. Soporta clic/tap, arrastre horizontal opcional, botones Anterior/Siguiente, flechas del teclado y visor ampliado (`PhotoModal`).
- **Capítulos temáticos no cronológicos (`ChapterNav`):** `Todas (18)`, `Celebraciones (4)`, `Miradores (5)`, `Color y pausas (4)` y `Playas y agua (5)`, más acceso a `Carta final`.
- **Galería editorial 2D (`EditorialGallery`):** alternativa accesible y fallback automático si WebGL no está disponible, falla la inicialización, se pierde el contexto o el sistema solicita `prefers-reduced-motion`.
- **Visor ampliado (`PhotoModal`):** `Escape` para cerrar, trampa de foco, `inert` en el contenido de fondo, retorno de foco al control origen (incluido el botón `Ver fotografía` cuando se abre desde el canvas 3D), anuncio `aria-live`, navegación por flechas/botones/swipe táctil, y encuadre tipo *passe-partout* contenido (`max-width: 560px`) para `foto-14`.
- **Cierre emocional (`FinaleLetter`):** las 18 fotos se reúnen en un anillo tranquilo (o mosaico editorial con `object-fit: contain` para proporciones extremas en modo 2D), aparece `35 años juntos` y una carta breve, sincera y completamente editable sin datos biográficos inventados.
- **Audio local opcional (`useAmbientAudio` + `AudioControl`):** sin autoplay antes de interacción explícita del usuario; si no hay archivo en `public/audio/`, el reproductor se oculta sin generar peticiones 404 ni errores.

---

## 2. Arquitectura y dependencias

### Estructura del proyecto
```text
src/
  app/                 # App.tsx, App.module.css (orquestación de etapas, teclado y fallbacks)
  components/          # TopBar, ErrorBoundary
  content/             # anniversary.ts, photos.ts, types.ts (100 % editable)
  features/
    intro/             # Portada e invitación
    memories/          # ChapterNav, FocusCaptionBar, EditorialGallery, PhotoModal
    audio/             # useAmbientAudio, AudioControl
    finale/            # FinaleLetter
  scene/               # MemoryConstellationScene.ts (Three.js aislado), ConstellationCanvas.tsx
  styles/              # tokens.css, global.css
  utils/               # assets.ts, webgl.ts, photoLayout.ts
public/
  favicon.svg
  audio/README.md      # Guía para colocar fondo.mp3 opcional
  images/
    full/              # 18 derivados WebP optimizados sin metadatos (lado mayor máx. 1440 px)
    thumbs/            # 18 miniaturas WebP sin metadatos (lado mayor máx. 480 px)
scripts/
  process-photos.mjs         # Procesamiento local desde fotos/ usando docs/local-only/source-map.json
  source-map.example.json    # Plantilla sin nombres reales
  verify-public-assets.mjs   # Auditoría de metadatos WebP, extensiones prohibidas y cadenas filtradas
.github/workflows/
  deploy.yml           # Flujo oficial Vite -> GitHub Pages con permisos mínimos
docs/
  PROJECT_BRIEF.md
  START_HERE.md
  photo-inventory.md         # Inventario redactado para repositorio
  creative-direction.md      # Dirección de arte y textos propuestos
  architecture-decisions.md  # Decisiones técnicas (AD-01 a AD-06)
  quality-audit.md           # Auditoría independiente + tabla de remediación
  DELIVERY_REPORT.md         # Este documento
  local-only/                # IGNORADO POR GIT (hojas de contacto, JSON metadatos, source-map.json e inventario privado)
```

### Dependencias instaladas (`package.json`)
- **Runtime:**
  - `react` `^19.3.1` / `react-dom` `^19.3.1` (MIT)
  - `three` `0.187.0` (MIT) — alineado con `@types/three@0.187.0`
  - `gsap` `^3.15.1` (Standard 'no charge' license)
  - `lucide-react` `^1.94.0` (ISC)
  - `@fontsource/cormorant-garamond` `^5.3.1` (OFL-1.1) — solo subconjunto `latin`, pesos `400`/`500` (normal e italic)
  - `@fontsource/plus-jakarta-sans` `^5.3.1` (OFL-1.1) — solo subconjunto `latin`, pesos `400`/`500`
- **Desarrollo:**
  - `vite` `^8.4.5` (MIT), `@vitejs/plugin-react` `^6.3.1` (MIT)
  - `typescript` `^7.1.2` (Apache-2.0)
  - `@types/node` `^22.18.0`, `@types/react` `^19.3.4`, `@types/react-dom` `^19.3.0`, `@types/three` `0.187.0` (MIT)
  - `sharp` `^0.35.6` (Apache-2.0) — solo CLI local para generar derivados WebP sin metadatos

Sin backend, base de datos, autenticación, analítica, trackers ni CDN externos de fuentes.

---

## 3. Fotografías usadas e inventario de fechas

- **Total de originales encontrados en `fotos/`:** `18` JPEG progresivos únicos (`3.65 MB`, intactos y sin modificar; `fotos/` está en `.gitignore`).
- **Duplicados / casi-duplicados:** `0` exactos (SHA-256) y `0` casi-duplicados (hash perceptual).
- **Derivados públicos generados:** `36` archivos WebP (`18` en `public/images/full/foto-01.webp`..`foto-18.webp` + `18` en `public/images/thumbs/foto-01.webp`..`foto-18.webp`).

| Estado de fecha (`dateStatus`) | Cantidad | IDs | Nota |
| --- | ---: | --- | --- |
| `verified` | **0** | — | Ningún archivo incluye EXIF/XMP/IPTC con fecha de captura. |
| `approximate` | **0** | — | — |
| `needs-review` | **2** | `foto-08`, `foto-09` | Indicios visuales en pastel/prenda; **no** se muestra ninguna fecha en la interfaz hasta confirmación de Fabio. |
| `unknown` | **16** | `foto-01`–`foto-07`, `foto-10`–`foto-18` | Nombres de transferencia de WhatsApp y `mtime` descartados. No se asignan `2023` ni `2025` sin confirmación. |

Detalle completo (sin matrícula literal ni nombres originales) en [`docs/photo-inventory.md`](./photo-inventory.md). Respaldo privado con nombres exactos en `docs/local-only/photo-inventory-private.md` y `docs/local-only/source-map.json` (ignorados por Git).

---

## 4. Proceso de eliminación de metadatos y privacidad visual

1. **Inspección inicial:** revisión de marcadores binarios JPEG (`APP0`–`APP15`, `SOF`, `COM`, `SOS`) y `getexif()`/`IFD` con Python 3.10 + Pillow (`exiftool` no estaba instalado en el equipo). Resultado: los `18/18` originales solo contenían `APP0` JFIF v1.1 + `SOF2` progresivo (`0` EXIF, `0` GPS, `0` XMP, `0` IPTC, `0` ICC, `0` comentarios).
2. **Conversión segura (`npm run photos:process`):** `sharp` re-codifica en memoria (`.rotate()` + `.webp()`) sin copiar metadatos, generando:
   - `full/foto-XX.webp` (lado mayor máx. `1440 px`, calidad `84`, sin sobre-escalado).
   - `thumbs/foto-XX.webp` (lado mayor máx. `480 px`, calidad `80`, sin sobre-escalado).
3. **Difuminado de matrícula vehicular en `foto-10`:** aplicado **únicamente** en los derivados WebP públicos (`full` y `thumbs`) mediante `sharp` (desenfoque + desaturación) con aserción dimensional previa. Confirmado visualmente por el auditor independiente; el original en `fotos/` permanece intacto.
4. **Verificación automatizada (`npm run photos:verify` y `--dist`):** comprobó los `36` WebP en `public/images/` y `dist/images/`, validando estructura RIFF/WebP sin truncamiento, **`0` bloques `EXIF`, `XMP ` ni `ICCP`**, **`0` extensiones prohibidas** y **`0` nombres de WhatsApp o notas internas filtradas** en el bundle.
5. **Higiene de documentos y scripts:** los nombres originales de transferencia y el texto exacto de la matrícula se movieron a `docs/local-only/` (ignorado por Git). `src/content/photos.ts` no incluye `dateSource` en el bundle público.

### Advertencia crítica de privacidad (GitHub Pages)
**GitHub Pages publica todo el contenido de `dist/` en Internet, incluso si el repositorio es privado.** La etiqueta `<meta name="robots" content="noindex, nofollow" />` evita indexación básica en buscadores, pero **no** es control de acceso.

**Decisiones que Fabio debe confirmar antes de aprobar el primer `git push`:**
- [ ] Consentimiento de todas las personas identificables, especialmente:
  - `foto-14`: tercera persona adulta en primer plano + comensales/personal al fondo (además, confirmar si existe una copia de mayor resolución que `480×360`).
  - `foto-11`, `foto-12`, `foto-13`, `foto-16`: escenas de agua/playa en traje de baño o torso descubierto.
  - `foto-06` (cabello/vincha parcial de una niña en esquina inferior izquierda + imagen espejada horizontalmente), `foto-17` (visitantes al fondo, incluida menor de edad), `foto-05`, `foto-08`, `foto-12`, `foto-16`, `foto-18`.
- [ ] Aprobar el difuminado actual de la matrícula del automóvil rojo en `foto-10`.
- [ ] Confirmar años reales (`2023`, `2025` u otros) si desea mostrar fechas en `foto-08`, `foto-09` o alguna otra foto.
- [ ] Revisar si desea recortar `foto-06` o ajustar exposición en `foto-13` en futuros derivados.

---

## 5. Cómo cambiar textos, fotos y música

- **Dedicatoria, títulos, subtítulo, botones, carta y firma:** editar [`src/content/anniversary.ts`](../src/content/anniversary.ts).
  - Revisar también si prefieres `"Con todo mi cariño,"` (actual) o `"Con todo nuestro cariño,"` (para concordar con `"Abrir nuestro regalo"`).
- **Orden, capítulos, captions, `alt` y fechas opcionales:** editar [`src/content/photos.ts`](../src/content/photos.ts).
  - Para mostrar una fecha tras confirmarla, cambia `dateStatus: 'verified'` (o `showDateLabel: true`) y añade `dateLabel: '2025'` (o la fecha confirmada).
- **Música de fondo opcional:** coloca tu pista propia o con licencia en `public/audio/fondo.mp3` y vuelve a ejecutar `npm run build`. Vite detecta automáticamente los archivos de `public/audio/` en build-time (`vite.config.ts`). Si usas otro nombre/extensión, actualiza `audio.src` en `src/content/anniversary.ts`.

---

## 6. Comandos ejecutados y resultados comprobados

| Comando | Resultado real comprobado |
| --- | --- |
| `npm install` | Exitoso (`43` paquetes añadidos, `0` vulnerabilidades reportadas). |
| `npm run photos:process` | Exitoso: `18` originales (`3.65 MB`) → `18` `full` WebP (`2.90 MB`) + `18` `thumbs` WebP (`0.45 MB`) = **`3.35 MB`**; matrícula de `foto-10` difuminada con aserción dimensional. |
| `npm run photos:verify` | Exitoso: `36` imágenes verificadas, `0` chunks de metadatos, `0` archivos prohibidos, `0` cadenas filtradas. |
| `npm run typecheck && npm run build` | Exitoso (`tsc -b --noEmit` sin errores; Vite `8.4.5` compiló en `694 ms`). Chunks: `index.css` `28.21 kB`, `index.js` `59.19 kB`, `gsap.js` `69.97 kB`, `react.js` `217.86 kB`, `three.js` `542.22 kB` (pre-gzip). |
| `node scripts/verify-public-assets.mjs --dist` | Exitoso: `dist/` total **`4.50 MB`**, `0` metadatos, `0` archivos prohibidos, `0` cadenas filtradas. |
| Verificación de subruta `/regalo/` en `dist/` | Comprobado en `dist/index.html`, `dist/assets/index-*.css` (`@font-face` `/regalo/assets/*.woff2`) y `resolveAssetUrl()` compilado en `dist/assets/index-*.js` (`/regalo/`). |
| Escaneo de privacidad en archivos versionables | `0` coincidencias para la matrícula literal; la única coincidencia para `WhatsApp Image 2026-` es la expresión regular de detección dentro de `scripts/verify-public-assets.mjs`. |

---

## 7. Auditoría de calidad y estado de validación en navegador

- **Auditoría independiente (`quality-auditor`):** ejecutada de solo lectura sobre código y muestra de 9 WebP. Halló `0` blockers, `0` críticos, `5` altos, `11` medios y `10` bajos. Se corrigieron los `5` altos, `10` de los `11` medios (`MED-02` queda pendiente de confirmación de consentimiento de Fabio) y los bajos principales (ver detalle completo en [`docs/quality-audit.md`](./quality-audit.md)).
- **Validación en navegador en vivo (PENDIENTE):** el subagente `browser` falló con error de cuota **`RESOURCE_EXHAUSTED` (código `429`)** antes de poder abrir `http://127.0.0.1:4173/regalo/` y capturar screenshots. Por lo tanto, **no** se afirman pruebas visuales en vivo ni capturas reales todavía.
  - **Cómo probarlo localmente tú mismo (recomendado antes de publicar):**
    ```powershell
    npm run preview
    ```
    Abre `http://127.0.0.1:4173/regalo/` y revisa:
    - Anchos `360`, `390`, `768`, `1280` y `1440 px` (y móvil horizontal `844×390`).
    - Consola y pestaña Network de DevTools (confirmar `0` errores y `0` respuestas `404`).
    - Recorrido completo: Portada → `Abrir nuestro regalo` → Constelación 3D → Capítulos → Visor modal (`Escape`, flechas, swipe) → `Galería` 2D → `Carta final`.
    - `prefers-reduced-motion` y ausencia de WebGL.

---

## 8. Archivos exactos que quedarán públicos en GitHub Pages (`public/` → `dist/`)

Total en `public/`: **`3.36 MB`** (`38` archivos). Total compilado en `dist/` (incluye HTML, JS, CSS y fuentes `@fontsource` Latin): **`4.50 MB`**.

| Ruta pública | Tamaño | Descripción |
| --- | ---: | --- |
| `favicon.svg` | `478 B` | Ícono vectorial minimalista |
| `audio/README.md` | `767 B` | Nota breve de reemplazo de audio (sin datos personales; opcional dejar o mover) |
| `images/full/foto-01.webp` … `foto-18.webp` | `2.90 MB` (18 archivos) | Derivados optimizados máx. `1440 px`, sin metadatos; `foto-10` con matrícula difuminada |
| `images/thumbs/foto-01.webp` … `foto-18.webp` | `0.45 MB` (18 archivos) | Miniaturas optimizadas máx. `480 px`, sin metadatos; `foto-10` con matrícula difuminada |

Desglose por foto (`full` / `thumb` en KB):
`foto-01` `123.7 / 21.5`, `foto-02` `287.8 / 36.7`, `foto-03` `164.5 / 26.0`, `foto-04` `133.9 / 20.9`, `foto-05` `386.8 / 59.9`, `foto-06` `80.8 / 18.9`, `foto-07` `166.6 / 29.8`, `foto-08` `203.5 / 32.4`, `foto-09` `252.7 / 31.6`, `foto-10` `96.0 / 18.2` *(matrícula difuminada)*, `foto-11` `218.2 / 24.4`, `foto-12` `97.0 / 14.5`, `foto-13` `78.9 / 13.9`, `foto-14` `26.6 / 23.0` *(baja res. nativa `480×360`)*, `foto-15` `156.1 / 27.5`, `foto-16` `70.5 / 12.0`, `foto-17` `278.3 / 35.0`, `foto-18` `148.5 / 18.1`.

**Archivos que NO se suben (protegidos en `.gitignore`):**
- `/fotos/` (los 18 originales).
- `/docs/local-only/` (hojas de contacto, `photo-metadata.json`, `source-map.json`, `photo-inventory-private.md`, recorte de verificación de matrícula).
- `node_modules/`, `dist/` (se recompila en GitHub Actions).

---

## 9. Instrucciones para aprobar y publicar en GitHub Pages

Solo cuando hayas revisado las fotografías públicas, confirmado el consentimiento de las personas retratadas y probado el sitio localmente en `npm run preview`:

1. **Inicializar Git local y confirmar que `fotos/` y `docs/local-only/` no se incluyan:**
   ```powershell
   git init -b main
   git remote add origin https://github.com/FABIOS77/regalo.git
   git status
   ```
   *(Verifica que `fotos/` y `docs/local-only/` **no** aparezcan en `git status` antes de hacer commit.)*

2. **Primer commit y push:**
   ```powershell
   git add .
   git commit -m "feat: experiencia 35 aniversario lista para GitHub Pages"
   git push -u origin main
   ```

3. **Activar GitHub Pages en GitHub:**
   - Entra a `https://github.com/FABIOS77/regalo` → **Settings** → **Pages**.
   - En **Build and deployment** → **Source**, selecciona **GitHub Actions**.
   - Espera a que termine el workflow `.github/workflows/deploy.yml` en la pestaña **Actions**.
   - Verifica la URL publicada: `https://FABIOS77.github.io/regalo/`.

---

## 10. Limitaciones reales pendientes

1. **QA visual interactivo en navegador real:** pendiente de ejecutar debido al error de cuota `429` del subagente `browser`.
2. **Música de fondo:** no se incluyó ningún MP3 comercial; `public/audio/fondo.mp3` queda listo para que Fabio añada su pista propia o con licencia.
3. **Fechas reales (`0 / 18` verificadas):** todas las fechas permanecen ocultas hasta que Fabio confirme años (`2023`, `2025` u otros) en `src/content/photos.ts`.
4. **Resolución de `foto-14` (`480×360`):** presentada en marco contenido para evitar pixelación; si existe un original mayor, basta reemplazar el archivo en `fotos/` y re-ejecutar `npm run photos:process`.
5. **Revisión de consentimiento y estética puntual (`MED-02`):** `foto-06` (espejado/cabello parcial de menor), `foto-13` (contraluz), `foto-14` (tercer adulto) y escenas en traje de baño (`foto-11`, `foto-12`, `foto-13`, `foto-16`).
6. **SHAs de GitHub Actions:** `.github/workflows/deploy.yml` usa tags oficiales (`@v3`, `@v4`, `@v5`); opcionalmente pueden fijarse por SHA de commit.
