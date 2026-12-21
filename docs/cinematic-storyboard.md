# Guion cinematográfico y storyboard — «Todo lo que no cabe en una foto»

> **Documento rector de H08** (rediseño cinematográfico automático) para el 35.º aniversario de los padres de Fabio.  
> Fuente de verdad narrativa y de dirección visual. Complementa `docs/PROJECT_BRIEF.md` y sustituye el flujo de portada con CTA manual descrito anteriormente en `docs/creative-direction.md`.  
> **Veracidad:** `0 / 18` fotos tienen fecha de captura verificada. No se inventan fechas, años, ciudades, nombres, relaciones ni anécdotas. Todo texto visible vive centralizado en `src/content/story.ts`, `src/content/anniversary.ts` y `src/content/photos.ts`.

---

## 1. Dirección creativa del cortometraje

### Concepto: **«Todo lo que no cabe en una foto»**
En lugar de una portada de espera con botón *«Abrir nuestro regalo»*, la experiencia **arranca automáticamente** al cargar la página como un **cortometraje conmemorativo de 95 segundos** en 3D.

- **Qué es:** un relato íntimo, pausado y respirado que convierte dieciocho recuerdos reales en una secuencia continua de cámara, luz cálida, profundidad arquitectónica y palabras sinceras.
- **Qué NO es:** ni una plantilla de bodas, ni un *slideshow* plano, ni un carrusel de tarjetas, ni un tornado giratorio permanente de fotos.
- **Regla de oro visual:** en cada segundo existe **un único punto focal** (el número `35` escultórico, una fotografía protagonista o el mensaje final). Las fotografías nunca giran sin propósito ni se oscurecen con filtros artificiales.
- **Regla de audio y arranque inmediato (H08):** el film se inicia **visualmente de forma automática** en `t = 0 s`. Si existe `public/audio/fondo.mp3`, se intenta iniciar la reproducción suavemente manejando la promesa de `play()`. Si el navegador bloquea el autoplay o falta la pista, la película **continúa sin detenerse ni mostrar errores técnicos**, manteniendo un control discreto para activar/silenciar y pausar/reanudar la música.

### Identidad heredada y contención cromática
- **Base nocturna:** `--bg-void` (`#0B0E14`) → `--bg-canvas` (`#10151E`) → marcos grafito `--bg-mat` (`#141820`).
- **Acento champagne/dorado (`≤ 8 %` del área visible):** `--accent-champagne` (`#E4D1AC`) y `--accent-gold` (`#C9A96E`) únicamente en el `35` escultórico, líneas de `1px`, filetes de foco y partículas.
- **Fidelidad fotográfica:** planos de imagen con `MeshBasicMaterial` (sin alteración cromática por luces direccionales) para respetar el color real de la piel, el agua y el cielo en cada fotografía.
- **Tipografía:** `Cormorant Garamond` (titulares, mensajes breves y cifra `35` con `lining-nums`) y `Plus Jakarta Sans` (subtítulos de foto, HUD, controles y contadores con `tabular-nums`), servidas localmente con `@fontsource`.

---

## 2. Evolución visual, lumínica y de cámara (Curva de 95 s)

### 2.1 Curva de temperatura de color y atmósfera

| Escena | Tiempo | Temperatura ambiente | Fondo / Niebla | Luz de recorte / contorno | Comportamiento de partículas |
| --- | --- | --- | --- | --- | --- |
| **1. El número** | `0–7 s` | Cálida íntima (`~2900 K`) | `#080A10` | Filamentos champagne `#E4D1AC` dibujando el `35` | **Coalescencia:** motas flotantes se reúnen para esculpir el volumen `35`. |
| **2. El álbum cobra vida** | `7–18 s` | Cálida dorada suave (`~3100 K`) | `#0B0E14` | Key suave `#F2DFBE` en el marco de `foto-03` | **Apertura:** al atravesar el `35`, las partículas se abren suavemente en polvo de sala cálido. |
| **3. Celebraciones** | `18–33 s` | Ámbar de velas / madera (`~3000 K`) | `#0D0F14` | Filete champagne `#C9A96E` nítido en cada protagonista | **Respiración lenta:** deriva mínima; breve condensación dorada en el beat `32 → 35` de `foto-08`. |
| **4. Lugares y horizontes** | `33–49 s` | Neutra nocturna a brisa clara (`~4200 K`) | `#0B1018` | Recorte azulado pálido `#B8C7DC` detrás de los marcos | **Profundidad espacial:** parallax suave por planos mientras la cámara avanza. |
| **5. Pequeños momentos** | `49–64 s` | Luminosa neutra-cálida (`~3800 K`) | `#0E1117` | Sin tintes artificiales; brillo de marco vivo | **Brisa viva:** fluidez lateral contenida, dejando que dominen los colores reales. |
| **6. Junto al agua** | `64–78 s` | Fresca serena hacia crepúsculo (`~5200 K` → `~3600 K`) | `#091119` → `#0E1118` | Velo azul-plata muy tenue que **no tiñe** `foto-13` | **Calma de orilla:** velocidad mínima; deriva suave horizontal. |
| **7. La historia continúa** | `78–95 s` | Reunión cálida champagne (`~3100 K`) | `#0B0E14` | Resplandor contenido del `35` y filetes de los 18 marcos | **Encuentro:** las motas regresan en un halo tranquilo alrededor del `35` y las 18 láminas. |

### 2.2 Gramática de cámara y tratamientos obligatorios
- Todas las trayectorias se interpolan desde **un único reloj maestro (`t` de `0` a `95 s`)**, sin timelines GSAP competidores ni giros perpetuos.
- Cada fotografía protagonista se sostiene de frente al menos `1.6–2.4 s` para que pueda contemplarse con calma.
- **`foto-14` (`480×360`, `lowResolution: true`):** distancia media-larga (`~1.35×` más lejos) y escala reducida (`~0.76×`) en *passe-partout* grafito.
- **`foto-10` y `foto-12` (`1440×665`, `2.165:1`, `preserveFullFrame`):** marcos ultraanchos con proporción nativa intacta (`foto-10` ya usa derivado con matrícula difuminada).
- **`foto-11` (`665×1440`, `0.462:1`, `preserveFullFrame`):** marco ultravertical completo, encuadrando cabeza y agua de punta a punta.
- **`foto-13` (`1080×1440`, contraluz de atardecer):** exposición limpia sin tinte oscuro encima.
- **`foto-03` (`1080×1440`, hero):** margen limpio para no cortar calzado inferior.

---

## 3. Resumen maestro de las 7 escenas (`95.0 s`)

| # | Escena | Inicio – Fin | Dur. | Fotografías | Intención emocional | Movimiento de cámara dominante |
| ---: | --- | --- | ---: | --- | --- | --- |
| **1** | **El número que lo celebra todo** | `0.0 – 7.0 s` | `7.0 s` | — (escultura 3D `35`) | Pausa, asombro e intimidad | Dolly-in lento hacia el centro del `35` |
| **2** | **El álbum cobra vida** | `7.0 – 18.0 s` | `11.0 s` | `foto-03` (protagonista) + planos emergentes | Descubrimiento y elegancia cálida | Travesía a través del `35` + push-in hacia `foto-03` |
| **3** | **Celebraciones y momentos compartidos** | `18.0 – 33.0 s` | `15.0 s` | `foto-03`, `foto-01`, `foto-08`, `foto-14` | Gratitud, brindis y guiño `32 → 35` | Arcos cortos y serenos entre planos cálidos |
| **4** | **Lugares y horizontes** | `33.0 – 49.0 s` | `16.0 s` | `foto-09`, `foto-04`, `foto-02`, `foto-06`, `foto-15` | Amplitud, camino compartido y perspectiva | Dolly-through escalonado por profundidades |
| **5** | **Los pequeños momentos también cuentan** | `49.0 – 64.0 s` | `15.0 s` | `foto-07`, `foto-17`, `foto-05`, `foto-10` | Alegría cotidiana, color natural y frescura | Deslizamientos laterales luminosos |
| **6** | **Un rato más junto al agua** | `64.0 – 78.0 s` | `14.0 s` | `foto-18`, `foto-16`, `foto-12`, `foto-11`, `foto-13` | Serenidad, pausa afectiva y puente al cierre | Derivas frontales calmadas y retroceso final |
| **7** | **La historia continúa** | `78.0 – 95.0 s` | `17.0 s` | **Las 18** alrededor del `35` | Emoción serena, carta y reposo `completed` | Pull-back majestuoso hasta vista global |

> Verificación: `7 + 11 + 15 + 16 + 15 + 14 + 17 = 95.0 s`. Todas las **18 fotografías** (`foto-01`..`foto-18`) tienen su plano protagonista dedicado.

---

## 4. Desglose de beats clave

- **Escena 1 (`0–7 s`):** Partículas dispersas convergen en el `35` escultórico 3D + contorno fino champagne. En `2.6–5.8 s` aparece: *«Mamá y papá, esta historia merece una pausa.»* En `5.2–7.0 s` dolly-in atravesando el `35`.
- **Escena 2 (`7–18 s`):** Emerge `foto-03` desde la profundidad mientras 4–5 marcos vecinos se elevan suavemente en planos escalonados (rotaciones suaves `±8°` a `±14°`). Mensaje: *«No caben treinta y cinco años en dieciocho fotos, pero cada una guarda un poco de ustedes.»*
- **Escena 3 (`18–33 s`):**
  - `18.0–21.0 s`: `foto-03` (*Elegancia y calma en una noche especial.*)
  - `21.0–24.5 s`: `foto-01` (*Brindando juntos, en blanco y luz cálida.*)
  - `24.5–29.5 s` *(beat especial `32 → 35`)*: `foto-08` — transición tipográfica sutil `32` → línea fina → `35` con el mensaje: *«En una de estas fotos quedó guardado el 32. Hoy celebramos el 35.»* (strictamente referencia visual al pastel, **no** fecha de captura).
  - `29.5–33.0 s`: `foto-14` a distancia media-larga y escala compacta (*Una mesa compartida en buena compañía.*).
- **Escena 4 (`33–49 s`):** `foto-09` (`33.0–36.4 s`), `foto-04` (`36.4–39.4 s`), `foto-02` (`39.4–42.6 s`), `foto-06` (`42.6–45.6 s`), `foto-15` (`45.6–49.0 s`). Epígrafe: *«Los lugares cambian, las vistas son distintas y cada salida deja algo que merece quedarse.»*
- **Escena 5 (`49–64 s`):** `foto-07` (`49.0–52.5 s`), `foto-17` (`52.5–56.0 s`), `foto-05` (`56.0–59.8 s`), `foto-10` (`59.8–64.0 s`, `preserveFullFrame` + truck horizontal leve). Epígrafe: *«No todos los recuerdos necesitan una gran ocasión. A veces una pausa sencilla termina siendo una de las fotos que más nos gusta conservar.»*
- **Escena 6 (`64–78 s`):** `foto-18` (`64.0–66.5 s`), `foto-16` (`66.5–69.0 s`), `foto-12` (`69.0–71.8 s`, `preserveFullFrame`), `foto-11` (`71.8–74.6 s`, `preserveFullFrame` + tilt vertical leve), `foto-13` (`74.6–78.0 s`, exposición limpia). Epígrafe: *«Entre playas, agua y atardeceres, quedan pequeños instantes que ahora podemos volver a mirar.»*
- **Escena 7 (`78–95 s`):**
  - `78.0–83.5 s`: gran pull-back revelando las 18 láminas organizadas en anfiteatro sereno alrededor del `35` luminoso.
  - `83.5–87.5 s`: mensaje final *«35 años juntos — Todo lo que no cabe en una foto sigue vivo en la forma en que caminan juntos.»*
  - `85.5 – 93.0 s` (*Carta breve editable*): emerge la tarjeta editorial translúcida-cálida sobre el halo del `35` y las 18 fotos. Muestra el saludo, los tres párrafos breves y la firma editable de Fabio.
  - `93.0 – 95.0 s`: estado `completed` (sin auto-reinicio) con dos botones:
    - **`Volver a vivir nuestra historia`** (reinicia desde `t = 0 s`).
    - **`Explorar las fotografías con calma`** (abre la galería editorial y visor modal existentes).

---

## 5. Adaptación `prefers-reduced-motion` y fallback 2D

- **Fallback 2D (sin WebGL o pérdida de contexto):** reproduce exactamente las mismas 7 escenas, mismos tiempos (`95 s`), `35` vectorial SVG en apertura y cierre, transiciones suaves de opacidad/escala mínima en HTML/CSS y misma carta final con sus dos acciones.
- **`prefers-reduced-motion: reduce`:** sin movimiento de cámara ni vuelo de partículas; fundidos breves de opacidad (`≤ 180 ms`), lectura cómoda, pausa y avance manual por escena/scrubber siempre disponibles.

---

## 6. Controles mínimos durante la película

- **Arriba izquierda:** nombre discreto de la escena actual (oculto en Escena 1).
- **Arriba derecha:** botones compactos (`≥ 44×44 px` táctil en móvil):
  - Pausar / Reanudar historia (`Space`).
  - Activar / Silenciar música (`M`, solo visible si hay pista en `public/audio/`).
  - Ir al final (`Saltar al cierre`).
- **Borde inferior:** barra de progreso fina en champagne (`#C9A96E`) interactiva (permite scrubbing/salto directo) con marcas sutiles en `7, 18, 33, 49, 64, 78 s`.
- **En `completed`:** se ocultan Pausar e Ir al final; permanecen la carta, música (si existe), `Volver a vivir nuestra historia` y `Explorar las fotografías con calma`.
