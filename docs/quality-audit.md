# Auditoría independiente de calidad y privacidad — `regalo` (35.º aniversario)

> Auditoría estática de solo lectura realizada por `quality-auditor` sobre el código fuente, configuración de despliegue, artefactos compilados legibles y derivados WebP en `public/images/`, seguida del registro de remediación aplicada en el mismo ciclo.  
> **Nota de privacidad:** Las referencias literales a la matrícula vehicular de `foto-10` y los nombres originales de transferencia de WhatsApp fueron redactados en este documento público; el respaldo sin redactar vive en `docs/local-only/` (ignorado por Git).

## 1. Resumen ejecutivo inicial (antes de remediación)

- **Bloqueantes técnicos:** **0**
- **Críticos:** **0**
- **Altos:** **5** (`HIGH-01` a `HIGH-05`)
- **Medios:** **11** (`MED-01` a `MED-11`)
- **Bajos:** **10** (`LOW-01` a `LOW-10`)
- **Estado de publicación:** **NO PUBLICAR todavía** hasta que Fabio revise `docs/DELIVERY_REPORT.md`, confirme consentimiento/recortes visuales pendientes (`MED-02`) y apruebe el primer `git push`.

## 2. Tabla de hallazgos y estado de remediación

| ID | Severidad | Descripción | Estado tras remediación |
| --- | --- | --- | --- |
| `HIGH-01` | Alta | Matrícula vehicular y 18 nombres de archivo WhatsApp en `docs/photo-inventory.md` rastreado por Git. | **Corregido:** copia sin redactar archivada en `docs/local-only/photo-inventory-private.md`; redactado en todos los documentos rastreados (`photo-inventory.md`, `creative-direction.md`, `architecture-decisions.md`, `quality-audit.md`). |
| `HIGH-02` | Alta | Deriva vertical dependiente del framerate (`+=`) en tarjetas secundarias 3D (`MemoryConstellationScene.ts`). | **Corregido:** animación movida a `floatGroup` hijo independiente anclado a `0`. |
| `HIGH-03` | Alta | Colisión entre tweens GSAP y `lerp` en `tick()` sobre la tarjeta protagonista (`MemoryConstellationScene.ts`). | **Corregido:** `card.group` es propiedad exclusiva de GSAP y `card.floatGroup` es propiedad exclusiva de `tick()`. |
| `HIGH-04` | Alta | Carrera de carga en `upgradeFullTexture()`, `break` prematuro en `evictExcessFullTextures()` y `dispose()` sobre textura aún asignada. | **Corregido:** deduplicación con `inFlightFullLoads`, `.dispose()` al reemplazar, recorrido completo saltando `selectedId` sin `break`, y fallback seguro a `thumbTexture ?? placeholderTexture` antes de `dispose()`. |
| `HIGH-05` | Alta | Pérdida de foco a `<body>` al cerrar `PhotoModal` abierto desde el canvas 3D y al cambiar de etapa. | **Corregido:** ref de retorno al botón «Ver fotografía» de `FocusCaptionBar` + foco programático al encabezado `<h1>` entrante (`tabIndex={-1}`) al cambiar `stage`. |
| `MED-01` | Media | Cadenas editoriales internas `dateSource` incluidas en el bundle público (`src/content/photos.ts`). | **Corregido:** propiedad `dateSource` eliminada de `src/content/types.ts` y `src/content/photos.ts`; conservada solo en documentación de curaduría. |
| `MED-02` | Media | Consentimiento/privacidad visual pendientes (`foto-06` menor parcial y espejado, `foto-14` tercer adulto, `foto-11`/`12`/`13`/`16` traje de baño, `foto-05`/`08`/`17`/`18` terceros). | **Pendiente decisión de Fabio:** documentado explícitamente en `docs/DELIVERY_REPORT.md` antes del primer `git push`. |
| `MED-03` | Media | 18 nombres originales de WhatsApp en `scripts/process-photos.mjs`. | **Corregido:** movidos a `docs/local-only/source-map.json` (ignorado); creado `scripts/source-map.example.json`. |
| `MED-04` | Media | Huecos en `scripts/verify-public-assets.mjs` y falta de verificación sobre `dist/` en CI. | **Corregido:** validación estricta de RIFF/WebP, rutas exactas, extensiones prohibidas en todo el árbol, escaneo de cadenas filtradas y paso `--dist` tras `npm run build` en `.github/workflows/deploy.yml`. |
| `MED-05` | Media | Permisos `pages: write` / `id-token: write` demasiado amplios en el job `build`. | **Corregido:** raíz en `permissions: contents: read`; permisos de escritura limitados al job `deploy`. |
| `MED-06` | Media | Tarjetas atenuadas fuera de capítulo clicables en 3D y desincronización de `selectedPhotoId`. | **Corregido:** `pickCard()` filtra por `this.chapter` y `handleSelectPhoto` en `App.tsx` valida pertenencia a `filteredPhotos`. |
| `MED-07` | Media | Solapamientos/estrecheces en landscape corto (`844×390`), `PhotoModal` y `TopBar` a `360px`. | **Corregido:** `TopBar` compacto en landscape corto, `.chapterDockFixed` ajustado, `usableHeightFraction = 0.40` en landscape corto, modal de 2 columnas en `max-height: 540px` landscape y `min-height: 0` en `.stage`. |
| `MED-08` | Media | Loop 3D activo en `reduced-motion` y tweens pausados al navegar dentro de `PhotoModal`. | **Corregido:** bucle detenido cuando `reducedMotion === true` tras asentar estado (y reseteo de paralaje/`floatGroup`); `immediate = true` cuando `paused === true`. |
| `MED-09` | Media | Carreras en fade/mute de audio (`useAmbientAudio.ts`) y desmontaje de `aria-live`. | **Corregido:** `isMutedRef`, `clearFade()` en `toggleMute()`, sin efectos secundarios en updaters de `setState`, `removeEventListener` + `removeAttribute('src')` y región `aria-live` persistente en `AudioControl`. |
| `MED-10` | Media | `aria-label` sobrescribía `alt` en `EditorialGallery`, `aria-live` envolvía botones en `FocusCaptionBar`, faltaba `aria-live`/`inert`/guard de foco en `PhotoModal`. | **Corregido:** `EditorialGallery` conserva `<img alt>` + caption con `<span className="sr-only">`; `aria-live` acotado a metadatos/caption en `FocusCaptionBar`; `PhotoModal` añade `aria-live`, guard `!dialogRef.current.contains(...)` y `inert` en el contenedor de fondo. |
| `MED-11` | Media | Contraste HUD translúcido bajo sobre zonas claras, recorte vertical de foco en `ChapterNav` y recorte de mosaico final. | **Corregido:** `--bg-hud` elevado a `rgba(11, 14, 20, 0.88)`, contadores aclarados, `padding-block: 0.45rem` + fade lateral en `ChapterNav`, y `preserveFullFrame` aplicado en `FinaleLetter` con `object-fit: contain`. |
| `LOW-01` | Baja | Doble llamada a `isWebGLAvailable()` sin liberar contexto y falta de `forceContextLoss()`. | **Corregido:** resultado memoizado con `WEBGL_lose_context?.loseContext()` y `forceContextLoss()` en `dispose()`. |
| `LOW-02` | Baja | Falta de listener `pointercancel`. | **Corregido:** añadido y limpiado en `MemoryConstellationScene.ts`. |
| `LOW-03` | Baja | Propiedad `card.activeTexture`, prop `isFinaleActive` fija, pesos `600` y subconjuntos `latin-ext` innecesarios. | **Corregido:** limpieza de propiedades/props sin uso y carga acotada a subconjuntos `latin` (`400`/`500`, normal e italic). |
| `LOW-04` | Baja | Leve ampliación de `foto-14` (`480×360`) en 1 columna de galería. | **Corregido:** `max-width: 480px; max-height: 360px` para `lowResolution`. |
| `LOW-05` | Baja | ErrorBoundary no envolvía aislado a `<ConstellationCanvas>` y faltaba `tabIndex={-1}` en `<main>`. | **Corregido:** `ErrorBoundary` dedicado con fallback a galería 2D, botón «Recargar página» en fallback raíz y `tabIndex={-1}` en `<main>`. |
| `LOW-06` | Baja | `aspect-ratio: 3 / 4` fijo en `IntroScreen`. | **Corregido:** `aspectRatio` calculado dinámicamente desde `heroPhoto.width / heroPhoto.height`. |
| `LOW-07` | Baja | Contención LCP y precarga ansiosa de Three.js. | **Documentado como mejora opcional futura:** no se refactorizó `ConstellationCanvas` a `React.lazy()` en este cierre para mantener simplicidad, ya que el build es rápido y `dist/assets/three-*.js` se cachea aparte. |
| `LOW-08` | Baja | Áreas táctiles de `40px` en `TopBar`/`AudioControl`. | **Corregido:** elevadas a `44px` (`2.75rem`) fuera de landscape ultra-corto. |
| `LOW-09` | Baja | Falta swipe en `PhotoModal`, `role="presentation"` redundante en canvas. | **Corregido:** soporte swipe horizontal en `PhotoModal` y `role="presentation"` eliminado. |
| `LOW-10` | Baja | Sin verificación dimensional previa al difuminado de `foto-10`, SHAs móviles en GitHub Actions y texto singular/plural. | **Corregido parcialmente:** aserción dimensional añadida en `scripts/process-photos.mjs`; SHAs fijos opcionales y revisión de tono singular/plural dejados como nota editorial para Fabio. |

## 3. Controles positivos verificados

- Subruta `/regalo/` consistente en `vite.config.ts`, `index.html`, `dist/index.html`, hojas CSS compiladas y `resolveAssetUrl()`.
- `public/images/full/foto-10.webp` y `public/images/thumbs/foto-10.webp` verificados visualmente con la matrícula difuminada y desaturada.
- Sin pista de audio local (`__LOCAL_AUDIO_FILES__ = []`), por lo que no se producen peticiones 404 ni autoplay.
- Ningún hecho biográfico, lugar o año `2023`/`2025` inventado; `0` fechas mostradas en interfaz.
- Tipografías autohospedadas (`@fontsource`); cero peticiones a CDN externos.
- `<meta name="robots" content="noindex, nofollow" />` incluido (no sustituye control de acceso real en GitHub Pages).

## 4. Qué no pudo verificarse aún

- **Pruebas interactivas en navegador vivo:** el subagente `browser` falló con error de cuota (`RESOURCE_EXHAUSTED`, código `429`) antes de capturar screenshots en `360`, `390`, `768`, `844×390`, `1280` y `1440 px` o leer logs de consola/red en vivo bajo `vite preview`. Pendiente de ejecutar manualmente o reintentar con otro modelo cuando el usuario lo indique.
- **Audio en reproducción real:** sin `public/audio/fondo.mp3` no se probó reproducción/pausa/fade en tiempo real.
- **Repositorio remoto y despliegue:** Git local aún no inicializado y GitHub Pages no configurado ni desplegado (intencionalmente retenido hasta aprobación explícita de Fabio).

---

## 5. Iteración de pulido UI, ritmo, nitidez y atmósfera 3D (`00-MASTER-PLAN` — Wave 0 a Wave 2)

### 5.1 Cambios integrados y verificados
- **Wave 0 (Contratos, copy y timeline dinámico):**
  - Eliminadas todas las menciones a «dieciocho fotos» / «18 fotos» en `src/content/story.ts`, `src/content/anniversary.ts`, `src/content/photos.ts` y `ChapterNav.tsx`.
  - Implementado cálculo dinámico de duración por lectura en `src/features/film/filmTimeline.ts` (`estimateReadingDuration` con `clamp(2.6 + palabras / 2.3, 6.0, 14.0)` y hasta `15.0 s` en inicios de capítulo con epígrafe + caption; duración total `173 s` = `2:53`).
  - Añadidos `shortLabel` por escena y `shortTitle` / `fullTitle` en `anniversary.ts` para eliminar cortes con `...` en móvil.
- **Wave 1 (Safe Zones, UI Chrome, Overlay/HUD/2D, Three.js y Galería/Scripts):**
  - Variables globales de safe zones (`--safe-top`, `--safe-bottom`, `--topbar-height`, `--hud-height`, `100dvh` con fallback `100vh`) en `src/styles/tokens.css` y `src/styles/global.css`.
  - `TopBar` y `FilmHud` sin truncamiento `...` desde `360px`, con dock inferior ergonómico (`Anterior / Pausar / Siguiente` + scrubber sincronizado a `173 s`, controles táctiles `>= 44px`).
  - `FilmOverlay` elevado al carril `68%–83%` en móvil retrato con tarjeta translúcida legible y sin caja vacía al pausar en Escena 7; paridad completa en `FallbackFilm2D` con imágenes `full/` y estrellas CSS respetando `prefers-reduced-motion`.
  - `CinematicFilmScene`: `dpr = Math.min(devicePixelRatio, 2)` en móvil y escritorio, `SRGBColorSpace`, `anisotropy <= 8`, `LinearMipmapLinearFilter` + `LinearFilter`, ventana deslizante `full/` `[idx - 1 .. idx + 2]` (incluyendo `foto-14`), encuadre portrait safe-zone (`12%–60%`), campo estelar cálido en shader GPU (`320` estrellas móvil / `640` escritorio), halo cálido detrás del marco activo y estela estelar en transiciones entre fotografías, con `dispose()` completo.
  - `FinaleLetter`, `ChapterNav` (`scroll-snap`), `EditorialGallery`, `PhotoModal` (`full/`, `dvh`, cierre `44×44px`) y presets mejorados para futuras re-exportaciones en `scripts/process-photos.mjs` (`1920px` q88 `smartSubsample: true` / `720px` q82) y `scripts/verify-public-assets.mjs` (sin re-codificar `.webp` existentes ni alterar `fotos/`).

### 5.2 Validaciones ejecutadas y matriz `MERGE-GATE.md`
- `npm run typecheck` (`tsc -b --noEmit`): **PASS** (exit code `0`).
- `npm run photos:verify`: **PASS** (`36` WebP, `0` metadatos, `0` cadenas filtradas).
- `npm run build` + `node scripts/verify-public-assets.mjs --dist`: **PASS** (`dist/index.html` con base `/regalo/assets/`, `4.53 MB` total).
- **Auditoría en vivo en Chrome (`vite preview` bajo `/regalo/`):**
  - `1440×900` (WebGL): inicio automático (`t: 0 -> 2 s`), pausa/reanudación, Anterior/Siguiente, salto a Escena 7 y carta final, repetición, `0` errores de consola/red.
  - `360×800` y `390×844` (WebGL, `dpr = 2`): `canvasDprRatio = 2`, `0` overflow horizontal, `0` truncamientos `...` en `FilmHud`/`TopBar`, caption `68%–83%` sin solapar foto ni dock (`92%`), modal en `full/` (`1080px`), estrellas y estela de transición visibles.
  - `768×1024` y `844×390`: `0` overflow horizontal, sin colisiones de encabezado ni HUD.
  - `prefers-reduced-motion: reduce` (`390×844`) y sin WebGL (`--disable-webgl --disable-gpu`, `390×844`): fallback 2D con `images/full/`, estrellas estáticas, foto terminando en `50%` y caption iniciando en `70%` (`0` solapamiento), `0` errores de consola/red.

### 5.3 Nota sobre resolución de originales
- Ningún archivo de `public/images/` ni de `fotos/` fue re-codificado en esta iteración.
- `foto-14.webp` (`26.6 KB`, `480×360`) proviene de un original WhatsApp ya reducido a `480×360` (`22.6 KB`). Si Fabio consigue versiones originales de cámara (especialmente para `foto-14`, y opcionalmente `foto-06`/`10`/`12`/`13`/`16`), puede reemplazarlos en `fotos/` y ejecutar `npm run photos:process && npm run photos:verify` para regenerar derivados a `1920px` q88 sin metadatos.

---

## 6. Iteración 2 — 19 Originales HD, Apertura Más Ágil y Audio Nostálgico (`00-MASTER-PLAN`)

### 6.1 Cambios integrados
- **Wave 0 (`AGENT-0-PHOTOS-ORIGINALS`):**
  - Reprocesamiento completo de las **19 fotografías** directamente desde `fotos/fotosOriginal/` (`71.01 MB`, solo lectura intacta) hacia `public/images/full/foto-01..19.webp` (`1920 px`, WebP q88 `smartSubsample: true`, `8.11 MB`) y `public/images/thumbs/foto-01..19.webp` (`760 px`, WebP q82, `1.18 MB`), con auto-rotación EXIF (`rotate()`), decodificación tolerante (`{ failOn: 'none' }` para `foto-13`), eliminación total de EXIF/GPS/XMP/IPTC/ICC y difuminado ampliado de matrícula verificado visualmente en `foto-10.webp`.
  - Actualizado [photos.ts](file:///c:/Users/saldi/Documents/regalo/src/content/photos.ts) con dimensiones reales de las 19 fotos, textos preservados para las 13 mantenidas, `alt` y captions coherentes para las 5 reemplazadas (`foto-09`, `foto-15`, `foto-16`, `foto-17`, `foto-18`) y la nueva `foto-19` (`celebraciones`, `preserveFullFrame: true`).
  - [verify-public-assets.mjs](file:///c:/Users/saldi/Documents/regalo/scripts/verify-public-assets.mjs) refactorizado para leer dinámicamente los IDs desde `src/content/photos.ts` (cero constantes `18` hardcodeadas) y bloquear fugas de nombres de cámara `IMG_YYYYMMDD_HHMMSS` en `public/` y `dist/`.
  - Documentado el mapeo exacto en [photo-inventory.md](file:///c:/Users/saldi/Documents/regalo/docs/photo-inventory.md).
- **Wave 1 (`AGENT-1-OPENING-PACING` + `AGENT-2-AUDIO-THEME`):**
  - Apertura agilizada: Escena 1 (`35`) reducida de `7.5 s` a **`4.8 s`** (`-36 %`), Escena 2 (`foto-03`) de `10.5 s` a **`7.0 s`** (`-33 %`), Escena 3 beat 1 (`foto-03`) de `10.0 s` a **`6.2 s`** (`-38 %`), y `foto-01` de `6.0 s` a **`5.2 s`** (`-13 %`); mensajes largos conservan el cálculo pausado de `2.3 palabras/s` (`6.0–15.0 s`). Duración total con 19 fotos: **`175.2 s`** (`2:55`).
  - [CinematicFilmScene.ts](file:///c:/Users/saldi/Documents/regalo/src/scene/CinematicFilmScene.ts) actualizado para 19 fotos sin constantes `18` (nueva posición dedicada de `foto-19`, corredor espaciado hasta `z = -71.4`, anfiteatro final dinámico `8 + 11` alrededor del `35` en `z = -79.0`, campo estelar extendido hasta `z = -92`).
  - [useAmbientAudio.ts](file:///c:/Users/saldi/Documents/regalo/src/features/audio/useAmbientAudio.ts) y [AudioControl.tsx](file:///c:/Users/saldi/Documents/regalo/src/features/audio/AudioControl.tsx) actualizados con `preload="metadata"`, `loop = true`, volumen cálido `0.40`, fade-in suave (`1.5 s`) y fade-out (`0.8 s`) por `requestAnimationFrame`, desbloqueo en primer toque móvil y pulso champagne discreto cuando el autoplay está bloqueado.
  - Detectada e integrada la pista local real `public/audio/fondo.mp3` (`3.45 MB`).

### 6.2 Validaciones ejecutadas (`MERGE-GATE.md` aprobado al 100 %)
- `npm run typecheck`: **PASS** (exit code `0`).
- `node scripts/verify-public-assets.mjs` y `--dist`: **PASS** (`19/19` fotos verificadas, `38` WebP, `0` metadatos, `0` filtraciones; `dist/` = `13.92 MB` incluyendo `dist/audio/fondo.mp3`).
- `npm run build`: **PASS** (`dist/index.html` con base `/regalo/`).
- **Auditoría visual en vivo en Chrome (`1440×900`, `390×844`, `360×800`):**
  - Verificadas visualmente `foto-19` nueva, las 5 reemplazadas (`foto-09`, `foto-15`, `foto-16`, `foto-17`, `foto-18`), difuminado completo de matrícula en `foto-10`, anfiteatro final de 19 fotos y galería editorial con 19 imágenes.
  - Audio real `/regalo/audio/fondo.mp3` servido con `HTTP 206`, reproducción activada por toque real en `360×800` mostrando `Pausar música` + `Silenciar música` + `Final` junto a `PEQUEÑOS MOMENTOS` con **`29 px` de holgura** (`chapterClipped: false`, `headerCollision: false`, `overflowX: false`) y **`0` errores de consola/red**.

---

## 7. Iteración 3 — 22 Fotografías (Boda 1991 + Puente) y Ritmo Fluido sin Alterar Duración ni Audio (`00-MASTER-PLAN`)

### 7.1 Cambios integrados
- **Wave 0 (`AGENT-0-NEW-PHOTOS-COPY`):**
  - Exportadas únicamente `foto-20.webp` (`boda 1.jpeg`, `1200×1599`, `159.6 KB` full / `42.1 KB` thumb), `foto-21.webp` (`boda 2.jpeg`, `1599×1200`, `198.5 KB` full / `48.8 KB` thumb) y `foto-22.webp` (`foto extra.jpeg`, `480×640`, `34.2 KB` full / `26.4 KB` thumb, `withoutEnlargement: true`, `lowResolution: true`), dejando intactas `foto-01..19` y `public/audio/fondo.mp3`.
  - Añadido capítulo inicial `el-comienzo` («Donde empezó todo») ubicando `foto-20`, `foto-21` y `foto-22` al inicio cronológico del recorrido (eliminando la repetición previa de `foto-03`) y condensados los epígrafes/captions más extensos a 9–11 palabras.
- **Wave 1 (`AGENT-1-TIMELINE-3D-22` + `AGENT-2-UI-FLOW-GALLERY-22`):**
  - [filmTimeline.ts](file:///c:/Users/saldi/Documents/regalo/src/features/film/filmTimeline.ts) normalizado mediante distribución proporcional (*water-filling*) a presupuesto fijo `TARGET_TOTAL_DURATION_SEC = 175.2 s`:
    - **Antes (19 fotos):** `175.2 s` (picos de hasta `15.0 s`).
    - **Después (22 fotos):** **`175.2 s` exactos** (`Δ = 0.0 s`; apertura `4.0 s`, 22 fotos entre **`6.0 s` y `8.1 s`**, media **`7.05 s`**, cierre `16.0 s`).
  - [CinematicFilmScene.ts](file:///c:/Users/saldi/Documents/regalo/src/scene/CinematicFilmScene.ts) y [photoLayout.ts](file:///c:/Users/saldi/Documents/regalo/src/utils/photoLayout.ts) adaptados a las 22 fotos (hero dinámico `foto-20`, corredor 3D hasta `z = -84.2`, anfiteatro final `9 + 13` en `z = -92.0`, tope de lado largo `1.92` para baja resolución vertical y horizontal).
  - [FilmOverlay.tsx](file:///c:/Users/saldi/Documents/regalo/src/features/film/FilmOverlay.tsx) y [FilmOverlay.module.css](file:///c:/Users/saldi/Documents/regalo/src/features/film/FilmOverlay.module.css) con entrada ágil (`360 ms`) y cobertura completa de `El comienzo`.

### 7.2 Validaciones ejecutadas (`MERGE-GATE.md` 100 % en verde)
- `git status public/audio src/features/audio`: vacío (`0` cambios en `fondo.mp3` ni en lógica de audio).
- `npm run typecheck`: **PASS** (`0` errores).
- `node scripts/verify-public-assets.mjs` y `--dist`: **PASS** (`22/22` fotos verificadas, `44` WebP, `0` metadatos, `0` filtraciones; `dist/` = `14.42 MB`).
- `npm run build`: **PASS**.
- **QA visual en vivo en Chrome (`1440×900`, `360×800`, `390×844`):**
  - Verificadas visualmente `boda 1` (`foto-20`), `boda 2` (`foto-21`), `foto extra` (`foto-22`), anfiteatro final de 22 fotos, galería con 22 imágenes y 5 capítulos, y `PhotoModal` (`01 / 22` en `full/`), con `0` errores de consola/red y `0` overflow horizontal.
