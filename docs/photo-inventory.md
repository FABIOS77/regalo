# Inventario y auditoría de fotografías — Fase 0

> Documento de curaduría técnica y visual. No contiene volcados crudos de metadatos ni nombres, parentescos o fechas inferidas.  
> Los originales permanecen intactos y en modo de solo lectura dentro de `fotos/` (ignorado por Git).  
> Los artefactos auxiliares de inspección (`photo-metadata.json` y hojas de contacto) viven únicamente en `docs/local-only/` (ignorado por Git).

## 1. Resumen general

| Métrica | Valor verificado |
| --- | --- |
| Total de archivos | **18** (`foto-01` a `foto-18`) |
| Formato y modo de color | **18 / 18** JPEG (`.jpeg`), `RGB`, codificación progresiva (`SOF2` / `0xFFC2`) |
| Tamaño total de originales | `3,829,982` bytes (`3.65 MB`) |
| Duplicados exactos (SHA-256) | **0** (18 hashes únicos) |
| Casi-duplicados (hash perceptual, umbral 10) | **0** (revisión visual confirma 18 tomas distintas) |
| Orientación | **9 verticales** (`portrait`) / **9 horizontales** (`landscape`) |
| Metadatos EXIF / GPS / XMP / IPTC / ICC / COM | **0 / 18** archivos contienen alguno de estos bloques |
| Resolución baja (< 1 MP) | **1 archivo** (`foto-14`: `480 x 360`, `0.17 MP`, `22.6 KB`) |
| Proporciones extremas (requieren encuadre seguro) | **3 archivos** (`foto-10` `2.167`, `foto-12` `2.167`, `foto-11` `0.462`) |

### Desglose de metadatos y marcadores JPEG inspeccionados
La inspección técnica con Python 3.10.11 y Pillow (`PIL` 11.2.1) —alternativa local ante la ausencia de `exiftool`— verificó `getexif()`, sub-IFDs y escaneo de segmentos binarios JPEG (`APP0`–`APP15`, `SOF`, `COM`, `SOS`).  
En **los 18 archivos**, los únicos marcadores presentes son:
- `0xFFE0` (`APP0`, longitud `16`, tipo `JFIF`, versión `1.1`, unidad `0`, densidad `1x1`)
- `0xFFC2` (`SOF2`, longitud `17`, 8 bits, JPEG progresivo)
- `SOS` (`Start of Scan`, offset `224`–`235`)

Resultados booleanos globales: `any_exif: false`, `any_gps: false`, `any_xmp: false`, `any_iptc: false`, `any_icc: false`, `any_comment: false`, `exif_orientation_tag: null` en las 18 imágenes.

### Desglose de confiabilidad de fechas

> **Regla aplicada:** Los nombres de archivo `WhatsApp Image ...`, así como las fechas de modificación del sistema de archivos (`mtime`), reflejan transferencia o copia local, **no** la fecha real de captura. Ninguna foto recibe los años `2023` o `2025` sin confirmación explícita o metadatos de captura verificados.

| Estado (`dateStatus`) | Cantidad | IDs |
| --- | ---: | --- |
| `verified` | **0** | — |
| `approximate` | **0** | — |
| `needs-review` | **2** | `foto-08`, `foto-09` (indicios textuales visibles en la imagen; no equivalen a fecha verificada) |
| `unknown` | **16** | `foto-01`–`foto-07`, `foto-10`–`foto-18` |

### Nota de privacidad y calidad
- **Metadatos:** Aunque ninguno de los 18 originales conserva EXIF, GPS, XMP, IPTC, ICC ni comentarios, la generación de derivados WebP públicos elimina metadatos por diseño y vuelve a verificarse antes del despliegue.
- **Matrícula vehicular visible (prioridad alta):** `foto-10` muestra de forma legible la matrícula **`[matrícula redactada en documento; difuminada en derivado público]`** (con pequeña leyenda regional superior) en un automóvil rojo estacionado detrás de la mesa. Se mantiene difuminada/desaturada en los derivados públicos (`public/images/{full,thumbs}/foto-10.webp`).
- **Terceros y menores en segundo/primer plano:**
  - `foto-06`: parte de la cabeza/coleta de una niña con vincha rosada en la esquina inferior izquierda.
  - `foto-17`: visitantes al fondo a la izquierda, incluida una persona menor de edad.
  - `foto-14`: una tercera persona adulta en el primer plano de la mesa (confirmar consentimiento) y comensales/personal reconocibles al fondo.
  - `foto-05`: varias personas en mesas/pasillo del fondo.
  - `foto-08`: torso/brazo parcial de una persona con vestido amarillo en el borde izquierdo.
  - `foto-12`: piernas/pies de una persona en escalones al fondo superior central y borde de manga abajo a la derecha.
  - `foto-16` y `foto-18`: bañistas/visitantes distantes en la playa.
- **Ropa de baño y publicación pública:** `foto-11`, `foto-12`, `foto-13` y `foto-16` muestran escenas de agua/playa en traje de baño o torso descubierto. Confirmar consentimiento antes de publicar en un sitio estático accesible públicamente (GitHub Pages).
- **Calidad técnica:**
  - `foto-14` (`480 x 360`, `22.6 KB`) presenta baja resolución y artefactos visibles; evitar mostrarla a pantalla completa o en texturas grandes.
  - `foto-13` presenta contraluz marcado, rostros en sombra, ruido digital y ligera falta de nitidez.
  - `foto-06` es un autorretrato invertido horizontalmente (texto en camiseta espejado).
  - `foto-05` tiene dominante LED verde/cian; `foto-04` flash frontal intenso frente a cielo nocturno; `foto-01` dominante cálida de interior.

### Distribución de orientaciones y resoluciones
- **Verticales (`9`):** 8 en `1200 x 1600` (`0.75`, `1.92 MP`) y 1 ultravertical en `738 x 1599` (`0.462`, `1.18 MP`: `foto-11`).
- **Horizontales (`9`):** 2 en `1600 x 1200` (`1.333`, `1.92 MP`), 3 en `1600 x 1201` (`1.332`, `1.92 MP`), 1 en `1296 x 972` (`1.333`, `1.26 MP`), 2 panorámicas ultraanchas en `1599 x 738` (`2.167`, `1.18 MP`: `foto-10`, `foto-12`) y 1 de baja resolución en `480 x 360` (`1.333`, `0.17 MP`: `foto-14`).

---

## 2. Inventario detallado (`foto-01` .. `foto-18`)

> Todo texto legible citado (en pasteles, ropa, fachadas o embarcaciones) se documenta **únicamente como observación visual**; no confirma lugar, evento ni fecha de captura hasta que Fabio lo valide.

| ID | Referencia local (`docs/local-only/source-map.json`) | Dimensiones / ratio / orientación | Tamaño | Fecha de captura | Etiqueta / origen de metadatos | Estado (`dateStatus`) | Categoría visual propuesta | Descripción visual neutral | Observaciones (calidad, encuadre, luz, texto visible, privacidad) |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| `foto-01` | `foto-01` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `191,422 B` (`186.9 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Interior y brindis | Dos personas adultas vestidas de blanco sentadas en un sofá claro de cuero frente a paneles de madera, sosteniendo copas tipo cóctel/postre con cobertura oscura. | Buena nitidez; dominante cálida de luz interior/flash; mesa circular en primer plano inferior; documento enmarcado decorativo en la pared (texto no personal/ilegible). |
| `foto-02` | `foto-02` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `346,257 B` (`338.1 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Exterior marítimo / embarcación | Dos personas adultas de pie en un muelle adoquinado frente a agua turquesa, con una gran embarcación de cruceros blanca detrás bajo cielo despejado con nubes. | Muy buena luz diurna y nitidez; borde de toalla azul visible abajo a la izquierda; texto visible en el casco: `"SERENADE OF THE SEAS"` (no indica fecha). |
| `foto-03` | `foto-03` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `233,202 B` (`227.7 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Interior y celebración | Dos personas adultas posando en una escalera interior con barandal de madera y detalles dorados; al fondo superior se observan mesas preparadas con mantelería blanca. | Buena nitidez e iluminación cálida artificial; ligero encuadre ajustado en el calzado inferior; sin rostros de terceros visibles. |
| `foto-04` | `foto-04` *(mapa local en `docs/local-only/source-map.json`)* | `1600 x 1200` (`1.333`, horizontal) | `181,804 B` (`177.5 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Mirador nocturno | Dos personas adultas detrás de una balaustrada clara, con un amplio horizonte urbano de edificios iluminados de noche y vegetación al fondo. | Flash frontal intenso sobre el primer plano frente a cielo nocturno muy oscuro; camiseta blanca con texto visible `"CAMBORIÚ"` / `"Santa Catarina"` (indicio de prenda, no confirma lugar/fecha). |
| `foto-05` | `foto-05` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `458,382 B` (`447.6 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Recinto decorado / urbano | Dos personas adultas bajo un arco blanco adornado con flores artificiales en la entrada de un recinto techado con mesas y numerosos paraguas de colores suspendidos. | Dominante LED verde/cian intensa en el arco y ropa; camiseta blanca con texto visible `"CAMBORIÚ"` y escritura pequeña similar a `"Santa Catarina"`. **Privacidad:** varias personas visibles al fondo. |
| `foto-06` | `foto-06` *(mapa local en `docs/local-only/source-map.json`)* | `1296 x 972` (`1.333`, horizontal) | `109,323 B` (`106.8 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Mirador en altura / autorretrato | Autorretrato de dos personas adultas dentro de una cabina acristalada con estructura amarilla; detrás se ve una bahía amplia, edificios altos, río y cerros bajo cielo nublado. | **Imagen espejada horizontalmente** (texto de camiseta `"CAM..."` y gorra invertidos); ligero contraluz en el cielo; yema de dedo visible abajo a la derecha. **Privacidad:** parte de la cabeza/coleta de una niña con vincha rosada en la esquina inferior izquierda. |
| `foto-07` | `foto-07` *(mapa local en `docs/local-only/source-map.json`)* | `1600 x 1201` (`1.332`, horizontal) | `236,741 B` (`231.2 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Arquitectura temática | Dos personas adultas de pie en una explanada adoquinada frente a una gran fachada multicolor estilo castillo con torres cónicas bajo cielo parcialmente nublado. | Buena nitidez y exposición equilibrada; carrito/estructura oscura recortada en el borde derecho; pequeñas figuras distantes en la sombra de las puertas; texto visible en torre azul: `"Beto Carrero"`. Confirmar si coincide o difiere en viaje respecto a `foto-17`. |
| `foto-08` | `foto-08` *(mapa local en `docs/local-only/source-map.json`)* | `1600 x 1201` (`1.332`, horizontal) | `266,054 B` (`259.8 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). **Indicio visual interno:** texto en pastel `"Feliz Aniversario 32"`. | `needs-review` | Celebración / mesa interior | Dos personas adultas sentadas junto a una mesa con mantel blanco y copas, frente a una pared geométrica plateada, sosteniendo un pastel rojo en forma de corazón con fresas. | Buena nitidez y luz interior; **clave para fecha:** el pastel dice `"Feliz Aniversario 32"` (confirmar año exacto con Fabio; no inferir año automáticamente). **Privacidad:** persona con vestido amarillo parcialmente visible en el borde izquierdo. |
| `foto-09` | `foto-09` *(mapa local en `docs/local-only/source-map.json`)* | `1600 x 1201` (`1.332`, horizontal) | `294,800 B` (`287.9 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). **Indicio visual parcial:** camiseta `"Family CRUISE"` / `"RIO DE JANEIRO 202..."` (último dígito oculto por pliegue). | `needs-review` | Mirador diurno | Dos personas adultas abrazadas sobre una baranda rodeada de vegetación verde en altura, con una ciudad extensa, cerros costeros y cielo azul con nubes al fondo. | Excelente luz natural y nitidez; camisetas con texto visible `"Family CRUISE"` + `"RIO DE JANEIRO 202..."` (pliegue impide leer el final; texto en prenda no prueba fecha) y `"OLODUM"`. Sin terceros reconocibles. |
| `foto-10` | `foto-10` *(mapa local en `docs/local-only/source-map.json`)* | `1599 x 738` (`2.167`, horizontal ultraancha) | `139,667 B` (`136.4 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Pausa cotidiana / bebida | Dos personas adultas sentadas en una mesa azul de plástico frente a un quiosco pintado de amarillo y verde, cada una con un coco verde con popote y una lata roja entre ambos. | **Ratio panorámico `2.167`** (evitar recorte agresivo). **PRIVACIDAD ALTA:** automóvil rojo estacionado detrás muestra matrícula legible (`[redactada; difuminada en derivados WebP públicos]`). Camiseta con texto parcial `"BONITO"`/`"DO SUL"`; mascarilla desechable visible en la mano/regazo. |
| `foto-11` | `foto-11` *(mapa local en `docs/local-only/source-map.json`)* | `738 x 1599` (`0.462`, vertical ultraalta) | `230,893 B` (`225.5 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Río y naturaleza | Dos personas adultas dentro de un arroyo de agua en movimiento con pequeños saltos y vegetación densa alrededor; una lleva chaleco salvavidas rojo y gorro, la otra ropa de baño. | **Ratio ultravertical `0.462`** (cuidar encuadre en tarjetas/3D para no cortar cabezas ni pies); luz filtrada con leve velo suave en las ramas superiores. Ropa de baño: confirmar consentimiento. |
| `foto-12` | `foto-12` *(mapa local en `docs/local-only/source-map.json`)* | `1599 x 738` (`2.167`, horizontal ultraancha) | `129,972 B` (`126.9 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Aguas claras / peces | Dos personas adultas dentro de agua clara verdosa rodeadas de numerosos peces nadando cerca; al fondo se distinguen escalones y una plataforma de madera. | **Ratio panorámico `2.167`**; contraste fuerte entre sol y sombra. **Privacidad:** piernas/pies de una persona en escalones arriba al centro y borde de manga abajo a la derecha. Ropa de baño: confirmar consentimiento. |
| `foto-13` | `foto-13` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `133,628 B` (`130.5 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Atardecer junto al agua | Dos personas adultas sentadas sobre un borde claro con un cuerpo de agua amplio, costa lejana y cielo de atardecer nublado detrás. | **Calidad limitada:** fuerte contraluz, rostros subexpuestos, ruido digital visible (especialmente en tonos verdes/sombras de piernas) y ligera falta de foco. Torso descubierto: confirmar consentimiento. |
| `foto-14` | `foto-14` *(mapa local en `docs/local-only/source-map.json`)* | `480 x 360` (`1.333`, horizontal) | `23,113 B` (`22.6 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Mesa y celebración interior | **Tres** personas adultas sentadas alrededor de una mesa redonda con mantel blanco en un salón comedor de techo rojizo e iluminación empotrada, con otras mesas y comensales detrás. | **BAJA RESOLUCIÓN (`480x360`, `0.17 MP`, `22.6 KB`)** con suavidad y artefactos de compresión; evitar ampliación grande. **Privacidad:** tercera persona principal a la derecha + varios comensales/personal reconocibles al fondo. |
| `foto-15` | `foto-15` *(mapa local en `docs/local-only/source-map.json`)* | `1600 x 1200` (`1.333`, horizontal) | `219,272 B` (`214.1 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Interior / sala de descanso | Dos personas adultas sentadas en sillones oscuros alrededor de una mesita circular de vidrio con flores, frente a un gran mural fotográfico en blanco y negro/sepia de maletas y estación. | Buena nitidez y luz neutra interior; texto visible en el mural: `"LOCOMOTIVES"` y `"SHOP"`; mascarillas desechables visibles junto a la ropa/bolsillo (no se usan para inferir año). |
| `foto-16` | `foto-16` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `116,122 B` (`113.4 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Playa y mar | Dos personas adultas de pie en la orilla arenosa con olas suaves detrás y cielo azul despejado; llevan gorra/visera, gafas de sol y ropa de baño. | Luz solar fuerte con sombra dura sobre la arena; buena nitidez. **Privacidad:** varios bañistas distantes dentro del agua al fondo. Ropa de baño: confirmar consentimiento. |
| `foto-17` | `foto-17` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `333,465 B` (`325.6 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Arquitectura temática | Dos personas adultas posando frente a un acceso multicolor estilo castillo flanqueado por columnas con esculturas de caballos y palmeras bajo cielo azul. | Muy buena luz de tarde y nitidez; camiseta turquesa con texto visible `"FLORIANÓPOLIS"`. **Privacidad:** visitantes al fondo a la izquierda, incluida una persona menor de edad. Confirmar si pertenece al mismo viaje que `foto-07` o a otro. |
| `foto-18` | `foto-18` *(mapa local en `docs/local-only/source-map.json`)* | `1200 x 1600` (`0.75`, vertical) | `185,865 B` (`181.5 KB`) | — | Sin EXIF/XMP/IPTC/ICC/COM (solo `APP0` JFIF v1.1 + `SOF2`). Nombre WhatsApp/`mtime` descartados. | `unknown` | Playa y mar | Dos personas adultas de pie sobre una playa ancha de arena clara con sombrillas coloridas y línea de mar al fondo bajo cielo azul casi despejado. | Buena exposición y nitidez; camiseta sin mangas con diseño gráfico estilizado similar a `"BONITO"` (solo texto de prenda). **Privacidad:** numerosos visitantes y sombrillas distantes al fondo. |

---

## 3. Capítulos temáticos recomendados (provisionales)

Mientras no existan fechas verificadas, se recomienda **orden temático** con títulos neutrales en español basados únicamente en lo visible:

1. **A bordo y entre celebraciones** (`5` fotos): `foto-01`, `foto-02`, `foto-03`, `foto-08`, `foto-14`
   *Hilo visual:* interiores cálidos, escalera iluminada, brindis, mesa de celebración con pastel, comedor con tres personas y retrato junto a una gran embarcación blanca.
2. **Miradores, luces y horizontes urbanos** (`5` fotos): `foto-04`, `foto-05`, `foto-06`, `foto-09`, `foto-15`
   *Hilo visual:* vistas panorámicas diurnas y nocturnas, cabina en altura, pasillo decorado con paraguas y sala interior con mural de equipaje.
3. **Playas y aguas claras** (`5` fotos): `foto-11`, `foto-12`, `foto-13`, `foto-16`, `foto-18`
   *Hilo visual:* arena y olas bajo cielo azul, atardecer frente al agua, arroyo arbolado y aguas cristalinas con peces.
4. **Color, arquitectura y pausas al camino** (`3` fotos): `foto-07`, `foto-10`, `foto-17`
   *Hilo visual:* dos fachadas coloridas estilo castillo y una pausa informal con agua de coco junto a la calle.

---

## 4. Puntos que requieren confirmación de Fabio

- [ ] **Fechas y años (incluyendo `2023` y `2025`):** confirmar qué fotografías pertenecen a `2023`, `2025` u otros años, y cuáles prefieren mantenerse sin año visible.
- [ ] **`foto-08` (indicio `"Feliz Aniversario 32"`):** confirmar en qué año exacto se tomó la foto del pastel.
- [ ] **`foto-09` (indicio parcial `"Family CRUISE"` / `"RIO DE JANEIRO 202..."`):** el pliegue de la camiseta oculta el último dígito y una prenda no prueba la fecha de captura; confirmar año y evento real.
- [ ] **Agrupación por viaje (posibles coincidencias visuales, no duplicados):**
  - `foto-07` y `foto-17` (fachadas coloridas similares, pero con ropa distinta).
  - `foto-04`, `foto-05` y `foto-06` (camiseta blanca `"CAMBORIÚ"` similar).
  - `foto-02` y `foto-07` (atuendo gris/gorra/pantalón corto similar).
  - `foto-10`, `foto-11` y `foto-12` (salidas informales/agua; confirmar si corresponden al mismo recorrido).
  - `foto-16` y `foto-18` (dos escenas de playa diferentes).
- [ ] **Lugares y títulos:** validar si se desea mostrar nombres de ciudad/lugar en captions o mantener textos neutros sin ubicación (los textos de ropa/fachadas/casco no bastan como confirmación).
- [ ] **Captions y orden final:** aprobar o reemplazar los títulos de capítulos y escribir dedicatorias/pies de foto definitivos en español.
- [ ] **`foto-14` (baja resolución `480 x 360` y tercera persona):** indicar si existe una versión de mayor resolución en el archivo original del teléfono/familia; de no existir, se recomienda mostrarla en tamaño contenido. Confirmar consentimiento de la tercera persona adulta retratada.
- [x] **Privacidad en `foto-10` (matrícula vehicular redactada):** ya se aplicó difuminado/desaturado en los derivados WebP públicos (`full` y `thumbs`). Fabio debe confirmar si desea conservar este difuminado antes de publicar.
- [ ] **Respaldo privado local:** la correspondencia exacta con nombres originales de WhatsApp y el inventario sin redactar se conservan únicamente en `docs/local-only/` (ignorado por Git).
- [ ] **Ajustes puntuales en derivados:**
  - `foto-06`: confirmar si se recorta el borde inferior izquierdo (cabello de niña) y si se mantiene espejada o se corrige la inversión horizontal.
  - `foto-13`: confirmar si se conserva con ligero ajuste de exposición en el derivado o se mantiene el aspecto original.
  - `foto-10`, `foto-12`, `foto-11`: validar el encuadre en tarjetas/escena 3D dada su proporción extrema (`2.167` y `0.462`).
- [ ] **Consentimiento de publicación pública:** confirmar autorización de todas las personas identificables (incluidas fotos en ropa de baño `foto-11`, `foto-12`, `foto-13`, `foto-16` y presencia de terceros en fondo) antes de aprobar `git push` hacia GitHub Pages.
