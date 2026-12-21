# Inventario y auditoría de fotografías — Originales HD (22 fotos)

> Documento de curaduría técnica y visual. No contiene volcados crudos de metadatos (GPS/EXIF) ni fechas inferidas desde nombres de archivo.  
> Los originales permanecen intactos en modo solo lectura dentro de `fotos/fotosOriginal/` (ignorado por Git).  
> Todos los derivados públicos en `public/images/{full,thumbs}/` se generan con `sharp` eliminando EXIF, GPS, XMP, IPTC e ICC, aplicando auto-rotación EXIF (`rotate()`) y conservando el difuminado de matrícula en `foto-10`.

## 1. Resumen general (Iteración 3 — 22 fotos: 19 HD + 3 históricas)

| Métrica | Valor verificado |
| --- | --- |
| Total de fotografías | **22** (`foto-01` a `foto-22`, orden narrativo con `foto-20`, `foto-21` y `foto-22` abriendo la historia) |
| Origen | `fotos/fotosOriginal/` (`22` archivos locales intactos) |
| Perfil `full/` | Lado largo máx. `1920 px` (`withoutEnlargement: true`), WebP `quality: 88`, `smartSubsample: true`, `effort: 5` → **`8.49 MB`** |
| Perfil `thumbs/` | Lado largo máx. `760 px` (`withoutEnlargement: true`), WebP `quality: 82`, `effort: 5` → **`1.29 MB`** |
| Total `public/images/` | **`9.78 MB`** (`44` archivos WebP sin metadatos) |
| Históricas añadidas (Iteración 3) | **3** (`foto-20` boda 1991 cuerpo entero, `foto-21` boda 1991 primer plano, `foto-22` sendero arbolado) |
| Baja resolución nativa (< 1 MP) | **2** (`foto-14`: `480 × 360`; `foto-22`: `480 × 640`, ambas con `lowResolution: true` y sin reescalado artificial) |
| Proporciones extremas (`preserveFullFrame`) | **4** (`foto-10` `2.165`, `foto-11` `0.462`, `foto-12` `2.165`, `foto-19` `2.222`) |
| Metadatos en derivados públicos | **0 / 44** (EXIF, XMP e ICCP verificados en `0` por `verify-public-assets.mjs`) |

### Nota de fechas y privacidad
- Los nombres de cámara (`IMG_YYYYMMDD_...` o sellos numéricos) no se muestran ni se asumen como fechas verificadas en la interfaz (`showDateLabel` permanece inactivo).
- **Matrícula vehicular (`foto-10`):** difuminada y desaturada automáticamente en `public/images/{full,thumbs}/foto-10.webp` sobre el original HD `4608 × 2128`.
- **Decodificación tolerante:** `1682888740364.jpg` (`foto-13`) presenta un marcador SOS secuencial no estándar en JPEG y se procesa limpiamente con `{ failOn: 'none' }` + auto-rotación EXIF (`ori=6`).

---

## 2. Mapeo exacto (`archivo original -> foto-XX.webp`)

| ID | Archivo original (`fotos/fotosOriginal/`) | Estado | Capítulo | Dim. `full` | Peso `full` | Dim. `thumb` | Peso `thumb` | Descripción visual y notas |
| --- | --- | --- | --- | --- | ---: | --- | ---: | --- |
| `foto-01` | `IMG_20260108_213250.jpg` | Mantenida (HD) | `celebraciones` | `1440×1920` | `323.0 KB` | `570×760` | `47.3 KB` | Brindis vestidos de blanco en sofá claro junto a paneles de madera. |
| `foto-02` | `IMG_20260107_131942.jpg` | Mantenida (HD) | `horizontes` | `1440×1920` | `793.1 KB` | `570×760` | `93.9 KB` | Abrazados en muelle adoquinado frente a agua turquesa y gran barco blanco. |
| `foto-03` | `IMG_20260105_223502.jpg` | Mantenida (HD) | `celebraciones` | `1440×1920` | `436.1 KB` | `570×760` | `59.6 KB` | Foto protagonista: escalera interior iluminada con barandal dorado y mesas al fondo. |
| `foto-04` | `IMG_20250112_213351.jpg` | Mantenida (HD) | `horizontes` | `1920×1440` | `298.2 KB` | `760×570` | `50.2 KB` | Mirador nocturno detrás de balaustrada clara con ciudad iluminada detrás. |
| `foto-05` | `IMG_20250112_212256.jpg` | Mantenida (HD) | `color-pausas` | `1440×1920` | `892.0 KB` | `570×760` | `143.4 KB` | Bajo arco iluminado con flores y paraguas de colores suspendidos. |
| `foto-06` | `IMG_20250112_174416.jpg` | Mantenida (HD) | `horizontes` | `1920×1440` | `196.0 KB` | `760×570` | `40.2 KB` | Autorretrato en cabina acristalada amarilla con vista panorámica de bahía. |
| `foto-07` | `IMG_20250110_091913.jpg` | Mantenida (HD) | `color-pausas` | `1920×1442` | `410.7 KB` | `760×571` | `71.2 KB` | Explanada frente a gran fachada multicolor estilo castillo. |
| `foto-08` | `IMG_20231221_215449.jpg` | Mantenida (HD) | `celebraciones` | `1920×1442` | `529.6 KB` | `760×571` | `72.1 KB` | Mesa con pastel en forma de corazón con el número `32` visible (puente visual `32 → 35`). |
| `foto-09` | `IMG_20260103_080921.jpg` | **Reemplazada** | `horizontes` | `1920×1440` | `633.5 KB` | `760×570` | `90.2 KB` | Sentados juntos en un columpio decorativo con letras de colores y barco blanco al fondo. |
| `foto-10` | `1682888817802.jpg` | Mantenida (HD) | `color-pausas` | `1920×887` | `279.5 KB` | `760×351` | `45.9 KB` | Pausa con agua de coco (`preserveFullFrame: true`; matrícula vehicular difuminada). |
| `foto-11` | `1682888817395.jpg` | Mantenida (HD) | `playas-agua` | `887×1920` | `537.8 KB` | `351×760` | `67.7 KB` | Dentro de arroyo rodeado de vegetación (`ori=6` auto-rotada; `preserveFullFrame: true`). |
| `foto-12` | `1682888817229.jpg` | Mantenida (HD) | `playas-agua` | `1920×887` | `246.6 KB` | `760×351` | `34.8 KB` | En aguas claras verdosas rodeados de peces (`preserveFullFrame: true`). |
| `foto-13` | `1682888740364.jpg` | Mantenida (HD) | `playas-agua` | `1440×1920` | `244.4 KB` | `570×760` | `32.2 KB` | Sentados mirando el agua al atardecer (`ori=6` auto-rotada; decodificación tolerante). |
| `foto-14` | `1682888739987.jpg` | Mantenida | `celebraciones` | `480×360` | `31.4 KB` | `480×360` | `24.6 KB` | Mesa redonda compartida en salón comedor (`lowResolution: true`, `480×360` nativo). |
| `foto-15` | `IMG_20260104_141701.jpg` | **Reemplazada** | `horizontes` | `1440×1920` | `282.3 KB` | `570×760` | `41.2 KB` | Abrazados sobre muelle soleado frente al reflejo del agua y gran embarcación detrás. |
| `foto-16` | `IMG_20250109_125902.jpg` | **Reemplazada** | `playas-agua` | `1440×1920` | `327.5 KB` | `570×760` | `48.5 KB` | Abrazados bajo terraza techada frente a sombrillas, playa y mar tranquilo. |
| `foto-17` | `IMG_20260104_114355.jpg` | **Reemplazada** | `color-pausas` | `1440×1920` | `768.3 KB` | `570×760` | `106.6 KB` | Caminando juntos por calle peatonal de fachadas amarillas y banderines de colores. |
| `foto-18` | `IMG_20260107_085920.jpg` | **Reemplazada** | `playas-agua` | `1440×1920` | `760.3 KB` | `570×760` | `96.0 KB` | Abrazados en terraza de ladrillo junto al mar turquesa y barco blanco bajo cielo azul. |
| `foto-19` | `IMG_20240615_233844.jpg` | Nueva (Iter. 2) | `celebraciones` | `1920×864` | `311.1 KB` | `760×342` | `46.3 KB` | Beso bajo cortina de luces cálidas y flores decorativas junto a mesa con pastel (`preserveFullFrame: true`). |
| `foto-20` | `boda 1.jpeg` | **Nueva (Iter. 3 — inicio #1)** | `el-comienzo` | `1200×1599` | `159.6 KB` | `570×760` | `42.1 KB` | Boda 1991: retrato de cuerpo entero frente a frente, tomados de la mano entre columnas blancas. |
| `foto-21` | `boda 2.jpeg` | **Nueva (Iter. 3 — inicio #2)** | `el-comienzo` | `1599×1200` | `198.5 KB` | `760×570` | `48.8 KB` | Boda 1991: primer plano íntimo, ella apoyada en su hombro con velo blanco, él con corbatín azul. |
| `foto-22` | `foto extra.jpeg` | **Nueva (Iter. 3 — puente #3)** | `el-comienzo` | `480×640` | `34.2 KB` | `480×640` | `26.4 KB` | Autorretrato abrazados en sendero arbolado (`lowResolution: true`, `480×640` nativo sin ampliar). |
