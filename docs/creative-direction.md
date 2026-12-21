# Dirección creativa y editorial (referencia estética base — superada en flujo por H08)

> **Actualización H08:** La narrativa, el storyboard automático de 7 escenas (`95 s`) y el comportamiento de reproducción sin portada de espera están definidos en [`docs/cinematic-storyboard.md`](./cinematic-storyboard.md), que es ahora la fuente de verdad del producto. Este documento conserva el sistema visual base (paleta, tipografía, tokens y criterios de proporción fotográfica) reutilizado por el cortometraje y por la galería editorial secundaria (`Explorar las fotografías con calma`).

> Documento rector de dirección de arte, narrativa, sistema visual, comportamiento 3D y textos editables.  
> Basado en `docs/PROJECT_BRIEF.md`, `ANTIGRAVITY_PROMPT.md` y la inspección visual y técnica de `docs/photo-inventory.md` (`foto-01` a `foto-18`).  
> **Nota de veracidad:** no se inventan nombres, parentescos no confirmados, fechas, años, lugares, eventos ni anécdotas. Todo texto visible está redactado para poder personalizarse sin tocar la escena 3D.

---

## 1. Concepto creativo: «Constelación de papel y luz»

Una sala nocturna, íntima y atemporal donde **18 fotografías reales** descansan como láminas de archivo montadas sobre marcos de grafito oscuro con un filete mínimo de champagne, suspendidas en profundidad alrededor de una única protagonista iluminada con calma.

- **Referente sensorial:** un álbum impreso de calidad museográfica abierto bajo luz cálida al caer la noche; **nunca** una galería espacial de ciencia ficción, ni una plantilla de bodas brillante, ni un tornado rápido de imágenes.
- **Regla de oro del dorado (contención):** el champagne y el dorado suave actúan como acentos precisos (**≤ 8 %** del área visible): líneas de `1px`, etiquetas discretas de capítulo, indicador de foco, destellos mínimos y bordes activos. **Nunca** fondos dorados sólidos, titulares gigantes dorados ni degradados metálicos llamativos.
- **Principio de foco:** en todo momento existe **una sola fotografía o mensaje protagonista**. El movimiento, la profundidad y las partículas existen exclusivamente para enmarcar los recuerdos, jamás para competir con ellos.
- **Ausencia de cronología falsa:** como `0 / 18` imágenes cuentan con fecha de captura verificada (`16` `unknown`, `2` `needs-review`), el recorrido es **temático y emocional**, nunca una línea de tiempo artificial.

### Qué evitar explícitamente
- Giro rápido, constante o caótico de las 18 fotos («tornado»).
- Marcos blancos brillantes tipo Polaroid flotando sobre fondo negro (generan deslumbramiento y compiten con las fotos de playa y cielo).
- Luces de neón, *glassmorphism* recargado, *bloom* excesivo o *post-processing* pesado.
- Fotografías de stock en sustitución de los recuerdos familiares.
- Texto importante incrustado dentro de imágenes o del canvas WebGL.
- Mostrar fechas de transferencia (`2026-12-21` o nombres de WhatsApp) como fecha del recuerdo.

---

## 2. Selección de fotografía protagonista (Hero)

Evaluación realizada sobre las hojas de contacto locales (`docs/local-only/contact-sheet-1.jpg` y `contact-sheet-2.jpg`) considerando nitidez, armonía cromática con azul noche/grafito/champagne, ausencia de terceros reconocibles, privacidad y coherencia con el 35.º aniversario.

| Prioridad | ID | Ratio / Resolución | Motivo editorial | Consideración |
| --- | --- | --- | --- | --- |
| **1. Hero principal (recomendada)** | `foto-03` | `1200×1600` (`0.75`, vertical) | Paleta azul marino/negro, madera cálida y barandales dorados que funde orgánicamente con el fondo `#0B0E14`. Buena nitidez, postura cálida y cero terceros reconocibles. | Encuadre ligeramente ajustado en el calzado: usar `object-fit: contain` o margen interior sutil para no cortar los pies. |
| **2. Respaldo íntimo / primera foto en órbita** | `foto-01` | `1200×1600` (`0.75`, vertical) | Dos personas de blanco brindando en ambiente cálido; gran carga celebratoria, buena nitidez y cero terceros reconocibles. | Dominante ámbar intensa: equilibrar con marco grafito neutro sin alterar la piel. |
| **3. Hero horizontal (escritorio / vista ancha)** | `foto-09` | `1600×1201` (`1.332`, horizontal) | Excelente luz natural, abrazo claro en el centro, horizonte costero abierto y cero terceros reconocibles. | `dateStatus: 'needs-review'` por texto parcial en camiseta (`"202..."`); no atribuir año ni ciudad sin confirmación de Fabio. |
| **4. Respaldo luminoso de viaje** | `foto-02` | `1200×1600` (`0.75`, vertical) | Luz diurna muy limpia, agua turquesa nítida y presencia alegre de cuerpo entero. | El contraste celeste destaca mucho en portada nocturna; ideal como foto de apertura visual del capítulo de horizontes. |

### Fotografías que NO deben usarse como Hero principal
- **`foto-08`:** excelente para el capítulo de celebraciones, pero el pastel muestra `"Feliz Aniversario 32"`; usarla en la portada del 35.º aniversario podría confundir al visitante sin contexto previo.
- **`foto-14`:** baja resolución (`480×360`, `0.17 MP`) y tercera persona adulta sin confirmar consentimiento.
- **`foto-13`:** contraluz fuerte, sombras subexpuestas y ruido digital visible.
- **`foto-10`:** matrícula vehicular legible (`[redactada; difuminada en derivado público]`) y proporción panorámica extrema (`2.167`).
- **`foto-06`:** autorretrato invertido horizontalmente y cabello de niña parcialmente visible en esquina inferior izquierda.
- **`foto-05`:** dominante LED verde/cian intensa que choca con la calma editorial inicial y varias personas al fondo.

---

## 3. Arco emocional y storyboard de la experiencia

```mermaid
flowchart LR
  A["Portada / Invitación<br/>(Hero + Dedicatoria)"] --> B["Universo 3D<br/>(Órbita pausada, 18 fotos)"]
  B --> C["Capítulo 1<br/>Celebraciones (4)"]
  B --> D["Capítulo 2<br/>Horizontes (5)"]
  B --> E["Capítulo 3<br/>Color y pausas (4)"]
  B --> F["Capítulo 4<br/>Playas y agua (5)"]
  B -.->|"Alternador o fallback"| G["Galería 2D accesible"]
  C --> H["Visor modal<br/>(Teclado + foco)"]
  D --> H
  E --> H
  F --> H
  G --> H
  B --> I["Cierre emocional<br/>35 años juntos + Carta"]
  G --> I
```

### Escena 1 — Portada / Invitación
- **Propósito:** emocionar y orientar en menos de 5 segundos; sentirse como abrir un regalo hecho a mano.
- **Composición escritorio (`1280–1440 px`):** composición asimétrica editorial en `min-height: 100svh`. Columna izquierda (≈ `54 %`): dedicatoria breve en versalitas finas (`Para mamá y papá`), titular principal en serif (**`35 años de amor, miles de recuerdos`**), subtítulo de una línea y CTA principal (**`Abrir nuestro regalo`**), acompañado de un control discreto y explícito de audio opcional (**`Entrar con música`** si existe `public/audio/fondo.mp3`). Columna derecha (≈ `46 %`): lámina vertical `foto-03` suspendida con un ángulo casi imperceptible (`~2°`), marco de grafito con filete champagne `1px` y leve respiración atmosférica de motas de luz detrás.
- **Composición móvil (`360–390 px`):** apilado vertical sin scroll forzado. Dedicatoria arriba, vista previa contenida de `foto-03` (`max-height: 34svh`, sin recorte), titular en `clamp()`, subtítulo breve y botón de altura mínima `48px`.
- **Transición de entrada (`~1.2 s`, `--ease-silk`):** la portada se disuelve suavemente (`opacity` + `translateY(-10px)`), mientras la lámina `foto-03` retrocede con calma hacia la posición protagonista del anfiteatro 3D y las otras 17 fotos emergen progresivamente desde la penumbra azul noche. En `prefers-reduced-motion`: fundido simple de `180 ms`.

### Escena 2 — Universo de recuerdos (3D)
- **Propósito:** permitir contemplar y recorrer las 18 fotografías con calma, profundidad y claridad absoluta.
- **Distribución espacial:** anfiteatro elíptico abierto / cinta suave en profundidad (no un carrusel cerrado ni una nube densa). La foto seleccionada avanza hacia un escenario focal frontal, derecha y completamente legible; las demás 17 retroceden suavemente formando un horizonte sereno.
- **HUD mínimo y despejado:**
  - **Barra superior discreta:** nombre breve a la izquierda (`35 años · Recuerdos`), alternador segmentado **`Constelación` | `Galería`** y control de audio (si existe pista) a la derecha.
  - **Navegación de capítulos:** fila horizontal deslizable en móvil (sin desbordar), centrada en escritorio: `Todas (18)` · `Celebraciones` · `Miradores` · `Color y pausas` · `Playas y agua` · `Carta final`.
  - **Pie focal (debajo de la foto protagonista):** etiqueta de capítulo en champagne tenue, caption breve en marfil, contador tabular (`01 / 18`) y controles accesibles `Anterior`, **`Ver fotografía`** (abre el modal) y `Siguiente`.
- **Nunca depende del arrastre:** el usuario puede navegar todo con clics/taps, botones, teclado (`ArrowLeft`, `ArrowRight`, `Enter`) o vista `Galería`.

### Escena 3 — Visor modal (Lightbox)
- **Propósito:** honrar cada fotografía sin distracciones, con texto legible y máxima calidad acorde al original.
- **Composición:** fondo oscuro translúcido (`rgba(7, 9, 14, 0.92)`), imagen centrada con `object-fit: contain` (nunca recortada), filete de `1px` en champagne muy tenue. En escritorio (`≥ 1024 px`): imagen protagonista a la izquierda/centro y columna editorial estrecha a la derecha (`280–320 px`) con capítulo, caption, contador y controles; en móvil: imagen arriba y banda de caption + controles grandes abajo.
- **Regla especial para `foto-14` (`480×360`):** limitar el ancho visual máximo en CSS a `min(100%, 560px)` dentro de un marco *passe-partout* grafito generoso (`padding: clamp(16px, 4vw, 32px)`).
- **Fecha:** solo se renderiza `dateLabel` cuando `dateStatus === 'verified'` o cuando Fabio lo habilite explícitamente. Por defecto permanece oculto.

### Escena 4 — Galería 2D accesible (Alternativa y fallback WebGL)
- **Propósito:** ofrecer una experiencia igualmente cuidada cuando el usuario prefiere leer sin 3D, activa `prefers-reduced-motion` o el dispositivo no dispone de WebGL / pierde el contexto.
- **Composición:** rejilla editorial fluida agrupada por los 4 capítulos (con sus epígrafes cortos). Cada tarjeta usa marco grafito (`#141820`), filete sutil al foco/hover, contenedor que respeta la proporción real (`object-fit: contain` para `foto-10`, `foto-11`, `foto-12`), caption breve debajo y estado de foco visible.

### Escena 5 — Cierre emocional («35 años juntos»)
- **Propósito:** ofrecer una pausa final cálida y sincera donde todas las imágenes acompañan una dedicatoria personal breve.
- **Visual 3D:** las 18 láminas retroceden y se reúnen en un anillo elíptico quieto detrás de un velo radial suave (`rgba(11, 14, 20, 0.72)`), creando un halo cálido de recuerdos alrededor de la carta. En 2D / movimiento reducido: mosaico sereno atenuado de las 18 miniaturas detrás/encima de la carta.
- **Carta central:** columna única confortable (`max-width: 58ch`) sobre superficie grafito cálida (`#181D26`) con borde fino en champagne tenue (`rgba(201, 169, 110, 0.24)`), línea horizontal mínima, titular **`35 años juntos`** (`lining-nums`), carta editable de tres párrafos breves y firma editable.
- **Acciones finales:** **`Volver a recorrer los recuerdos`** y **`Volver al inicio`**.

---

## 4. Capítulos temáticos (orden no cronológico y editable)

| # | Slug / Etiqueta corta | Título editorial | Epígrafe breve (editable) | Fotos (orden sugerido) | Cantidad | Hilo visual y emocional |
| --- | --- | --- | --- | --- | ---: | --- |
| 1 | `celebraciones` / `Celebraciones` | **Celebraciones y mesas compartidas** | «Brindis, luz cálida y el placer de sentarse a celebrar.» | `foto-03`, `foto-01`, `foto-08`, `foto-14` | `4` | Tonos cálidos (madera, oro, marfil, rojo) que enlazan de forma natural con la portada. |
| 2 | `horizontes` / `Miradores` | **Miradores y horizontes** | «Vistas amplias, luces encendidas y la calma de mirar lejos.» | `foto-09`, `foto-04`, `foto-02`, `foto-06`, `foto-15` | `5` | Apertura del espacio: costa diurna, ciudad nocturna, muelle turquesa, cabina en altura y respiro sepia entre maletas. |
| 3 | `color-pausas` / `Color y pausas` | **Rutas de color y pausas** | «Instantes alegres, colores vivos y descansos sencillos en el camino.» | `foto-07`, `foto-17`, `foto-05`, `foto-10` | `4` | Energía luminosa y lúdica: fachadas estilo castillo, pasillo de paraguas y descanso con agua de coco. |
| 4 | `playas-agua` / `Playas y agua` | **Playas y aguas claras** | «Arena abierta, agua serena y una tarde tranquila junto a la orilla.» | `foto-18`, `foto-16`, `foto-12`, `foto-11`, `foto-13` | `5` | Cierre contemplativo desde la luz plena de la playa hasta el atardecer calmo de `foto-13`. |

---

## 5. Sistema de diseño (Design Tokens)

Todos los valores están centralizados en `src/styles/tokens.css`.

### 5.1 Paleta de color y contraste WCAG verificado

| Token CSS | Valor | Uso previsto | Contraste |
| --- | --- | --- | --- |
| `--bg-void` | `#0B0E14` | Fondo principal, canvas WebGL y niebla exponencial | Base |
| `--bg-canvas` | `#10151E` | Bandas de transición y fondo secundario de galería | — |
| `--bg-mat` | `#141820` | *Passe-partout* oscuro de tarjetas 2D/3D y foto `foto-14` | — |
| `--bg-elevated` | `#181D26` | Paneles, carta final, visor modal y tarjetas elevadas | — |
| `--bg-surface` | `#202530` | Controles interactivos, estado hover neutro, chips | — |
| `--bg-scrim` | `rgba(7, 9, 14, 0.90)` | Velo de modal y lectura de carta sobre constelación | — |
| `--text-ivory` | `#F4EFE6` | Titulares, texto principal, captions activos | **16.9:1** sobre `#0B0E14` · **14.8:1** sobre `#181D26` · **13.4:1** sobre `#202530` |
| `--text-secondary` | `#C2BDB2` | Cuerpo de la carta, subtítulos, controles secundarios | **10.3:1** sobre `#0B0E14` · **9.0:1** sobre `#181D26` · **8.2:1** sobre `#202530` |
| `--text-muted` | `#9E9A92` | Contadores, pies de ayuda, metadatos discretos | **6.9:1** sobre `#0B0E14` · **6.0:1** sobre `#181D26` · **5.5:1** sobre `#202530` |
| `--accent-champagne` | `#E4D1AC` | Eyebrow, anillo de foco, estado activo | **12.9:1** sobre `#0B0E14` · **11.3:1** sobre `#181D26` |
| `--accent-gold` | `#C9A96E` | Filete de marco enfocado, icono activo, acento de línea | **8.6:1** sobre `#0B0E14` · **7.6:1** sobre `#181D26` · **6.9:1** sobre `#202530` |
| `--border-subtle` | `rgba(244, 239, 230, 0.12)` | Divisores finos, bordes inactivos | Decorativo |
| `--border-gold` | `rgba(201, 169, 110, 0.28)` | Borde de tarjeta en foco, carta final, hover sutil | Decorativo |
| `--accent-gold-faint` | `rgba(201, 169, 110, 0.10)` | Relleno mínimo de píldora activa | — |
| `--focus-ring` | `#E4D1AC` | `outline: 2px solid`, `outline-offset: 3px` | **12.9:1** sobre `#0B0E14` |

### 5.2 Tipografía local (sin CDN externo)
- **Display / Editorial:** `@fontsource/cormorant-garamond` (`400`, `500`, `600` normal; `400`, `500` cursiva). Aplicar `font-variant-numeric: lining-nums proportional-nums;` en cifras como `35`.
- **UI / Lectura:** `@fontsource/plus-jakarta-sans` (`400`, `500`, `600`). Aplicar `tabular-nums` en contadores (`01 / 18`).

### 5.3 Escala, espaciado, radios, capas y movimiento
Ver implementación canónica en `src/styles/tokens.css`. Radios arquitectónicos (`3px` marcos, `4px` botones, `6px` carta/modal, `9999px` chips). Curvas `--ease-silk: cubic-bezier(0.22, 1, 0.36, 1)` y `--ease-settle: cubic-bezier(0.33, 1, 0.68, 1)`. Con `prefers-reduced-motion: reduce`, transiciones máximas de `180ms` solo con opacidad y sin deriva orbital ni movimiento de partículas.

---

## 6. Dirección de arte 3D e iluminación

- **Anfiteatro elíptico abierto:** 18 marcos con separación angular mínima de `20°`, radio X `≈ 7.8 u`, radio Z `≈ 5.6 u`, ondulación Y `±0.75 u`.
- **Escenario focal:** la foto seleccionada se acerca al frente (`z ≈ +3.8 u`, `1.08×`); respiración muy suave (`±0.03 rad`, periodo ~18 s) y parallax de puntero máx. `±2.5°` solo con puntero fino.
- **Materiales de fidelidad cromática:** planos fotográficos con `MeshBasicMaterial` (sin alteración por luces direccionales) y marcos grafito (`#252A35` → filete `#C9A96E` en foco) iluminados por luz ambiente cálida (`0.40`), clave cálida suave (`0.90`) y recorte azul noche (`0.45`).
- **Partículas:** un único `Points` procedural (`160` escritorio / `80` móvil; estáticas en `prefers-reduced-motion`), colores marfil y champagne suave con opacidad baja.
- **Encuadre proporcional real:**
  - `3:4` (`foto-01`, `02`, `03`, `05`, `13`, `16`, `17`, `18`): `1.80 × 2.40 u`
  - `4:3` (`foto-04`, `06`, `07`, `08`, `09`, `15`): `2.40 × 1.80 u`
  - Ultravertical `foto-11` (`0.462`): `1.15 × 2.50 u`
  - Ultraanchas `foto-10`, `foto-12` (`2.167`): `2.95 × 1.36 u`
  - Baja resolución `foto-14` (`480×360`): `1.92 × 1.44 u` y tope `max-width: 560px` en el visor modal

---

## 7. Textos propuestos y placeholders editables

Todos los textos viven centralizados en `src/content/anniversary.ts` y `src/content/photos.ts`.  
Elementos que Fabio puede personalizar libremente:
1. Dedicatoria (`"Para mamá y papá"`), tono singular/plural (`"mi cariño"` vs. `"nuestro cariño"`) y firma (`"Fabio"`).
2. Fechas reales (`dateStatus` / `dateLabel`) si decide confirmar `2023`, `2025` u otros años (en especial `foto-08` y `foto-09`).
3. Lugares/ciudades en captions (actualmente omitidos por no estar confirmados fuera del texto en prendas/fachadas).
4. Orden y nombres de capítulos y captions de las 18 fotos.
5. Pista de audio opcional en `public/audio/fondo.mp3`.
6. Decisiones de privacidad y retoque en derivados (`foto-10` matrícula vehicular difuminada en derivado público, `foto-14` copia mayor/consentimiento, `foto-06` espejado/recorte, `foto-13` exposición, consentimiento en fotos de playa y terceros).
