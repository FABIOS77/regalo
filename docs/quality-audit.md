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
