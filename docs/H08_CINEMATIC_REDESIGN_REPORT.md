# H08 — Informe de rediseño cinematográfico («Todo lo que no cabe en una foto»)

> **Repositorio:** `https://github.com/FABIOS77/regalo` (rama `main`)  
> **URL esperada de publicación:** `https://fabios77.github.io/regalo/`  
> **Documento rector (fuente de verdad narrativa):** [`docs/cinematic-storyboard.md`](./cinematic-storyboard.md)

---

## 1. Dirección creativa elegida

Se transformó la experiencia de una galería interactiva con portada de espera en un **cortometraje web conmemorativo automático de 95 segundos en 3D**, titulado **«Todo lo que no cabe en una foto»**:

- **Inicio inmediato sin pantalla de espera:** al abrir el enlace, la película comienza automáticamente (sin exigir pulsar *«Abrir nuestro regalo»*); al recargar la página, vuelve a comenzar desde `t = 0 s`.
- **Estética editorial y cinematográfica:** se conservó la identidad elegante (azul noche/grafito cálido `#080A10`–`#181D26`, marfil `#F4EFE6`, champagne `#E4D1AC` y dorado antiguo `#C9A96E` contenido `≤ 8 %`, tipografías autohospedadas `@fontsource/cormorant-garamond` y `@fontsource/plus-jakarta-sans`), evolucionando la atmósfera, temperatura lumínica, cámara y partículas a lo largo de las 7 escenas.
- **Autenticidad y fidelidad fotográfica:** las **18 fotografías reales** son las protagonistas; sus planos 3D utilizan `MeshBasicMaterial` con `toneMapped: false` y `fog: false` para conservar tonos de piel, luz diurna y atardecer reales sin alteración artificial. Se preservan proporciones nativas (`foto-10`, `foto-11`, `foto-12`), encuadre prudente de `foto-14` (`480×360`), matrícula difuminada de `foto-10`, y el puente visual `32 → 35` en `foto-08` estrictamente como detalle del pastel (nunca como fecha de captura).
- **Cierre sin bucle infinito:** en `completed` permanecen la composición final con las 18 fotos alrededor del `35` escultórico, la carta editable de Fabio y dos acciones explícitas:
  1. **`Volver a vivir nuestra historia`** (reinicia el cortometraje completo desde `t = 0 s`).
  2. **`Explorar las fotografías con calma`** (abre la galería editorial manual y visor modal reutilizados como experiencia secundaria).

---

## 2. Skills y documentación actualizadas

Para eliminar contradicciones con la antigua portada manual y establecer el cortometraje automático como fuente de verdad:

| Archivo | Cambio realizado |
| --- | --- |
| `.agents/skills/cinematic-storytelling/SKILL.md` | **Creada.** Define dirección de cortometraje web automático con reloj maestro único, máquina de estados, cámara 3D coreografiada, HUD mínimo, audio tolerante a bloqueo y cierre sin bucle. |
| `.agents/skills/anniversary-storytelling/SKILL.md` | **Actualizada.** Reemplazó el arco de invitación con CTA inicial por el arco automático H08 de 7 escenas y referencia directa a `docs/cinematic-storyboard.md`. |
| `.agents/skills/frontend-visual-design/SKILL.md` | **Actualizada.** Enfocada en escenario cinematográfico full-bleed, subtítulos con contraste sobre scrims, HUD mínimo y galería secundaria. |
| `.agents/skills/immersive-threejs/SKILL.md` | **Actualizada.** Adaptada a `setTime(t)` determinista, escultura procedural `35`, caché LRU de texturas full y ausencia de giros perpetuos. |
| `.agents/skills/accessibility-performance/SKILL.md` | **Actualizada.** Añade criterios de autoplay seguro, scrubber accesible, pausa automática al ocultar pestaña, `prefers-reduced-motion` y fallback 2D completo. |
| `docs/cinematic-storyboard.md` | **Creada.** Storyboard definitivo de 7 escenas (`95 s`), curva lumínica, gramática de cámara, banco de textos editables y adaptación 2D/`reduced-motion`. |
| `docs/PROJECT_BRIEF.md` y `docs/creative-direction.md` | **Actualizados.** Alineados a H08 referenciando `docs/cinematic-storyboard.md` como fuente de verdad. |
| `public/audio/README.md`, `README.md`, `package.json` | **Actualizados.** Eliminadas referencias obsoletas a la portada manual y documentada la ruta `src/content/story.ts`. |

*(Se eliminaron los componentes ya obsoletos de la versión anterior: `IntroScreen`, `FocusCaptionBar`, `MemoryConstellationScene` y `ConstellationCanvas`, conservando reutilizables `ChapterNav`, `EditorialGallery`, `PhotoModal`, `TopBar`, `ErrorBoundary`, `useAmbientAudio` y `AudioControl`.)*

---

## 3. Arquitectura de la secuencia y motor 3D

### Máquina de estados y controlador maestro
- **`AppMode`:** `'film' | 'explore'` (separado del estado del film para que explorar la galería pause limpiamente la línea de tiempo y resincronice al volver).
- **`FilmState`:** `'loading' | 'playing' | 'paused' | 'ending' | 'completed'`.
- **Controlador centralizado (`src/features/film/filmTimeline.ts` — `FilmTimelineController`):** un único tween maestro de GSAP (`0 → 95 s`, `ease: 'none'`) que alimenta determinísticamente a toda la aplicación sin timelines GSAP competidores. Soporta `play()`, `pause()`, `seek()`, `restart()` y `dispose()` limpio al desmontar.
- **Sincronización sin re-renders a 60 fps (`src/app/App.tsx`):** la escena 3D (`canvasRef.current.setTime(t)`) y la barra de progreso (`scaleX`) se actualizan de forma imperativa; React recibe actualizaciones únicamente al cambiar escena, beat fotográfico, revelación de carta o segundo entero (`Math.floor(t)`), guardando `{ scene, beat }` exactos desde el `t` real.
- **Pestaña oculta y autoplay seguro:** inicializa `hiddenPausedRef` con `document.hidden` para no reproducir en pestañas de fondo, pausa automáticamente en `visibilitychange` y respeta pausas manuales del usuario.

### Motor Three.js determinista (`src/scene/`)
- **`src/scene/sculpture35.ts`:** genera la escultura tridimensional `35` muestreando puntos desde un canvas offscreen (cero descargas externas de fuentes 3D), con caché de puntos compartida, anillos orbitales champagne y guardia `if (!group.visible) return` para evitar trabajo de CPU cuando está oculta.
- **`src/scene/CinematicFilmScene.ts`:**
  - Ubica las **18 fotografías** en zonas temáticas de profundidad a lo largo de un corredor espacial (`z = -2` a `-66.2`) y las reúne al final en un anfiteatro elíptico de dos anillos alrededor del `35` (`z ≈ -75`).
  - **Cero asignaciones de vectores por frame** (vectores scratch reutilizables), continuidad C0 exacta en todos los límites de escena (`t = 7, 18, 33, 49, 64, 78`), desvanecimiento de tarjetas ya pasadas para eliminar oclusiones en móvil vertical, y adaptación responsiva del anfiteatro en Escena 7 para que las **18 fotografías** se vean completas incluso en `390×844`.
  - **Gestión GPU acotada:** precarga `foto-03` primero, carga miniaturas progresivamente, usa caché LRU acotada (`MAX_FULL_TEXTURE_CACHE = 5`, reducida a `1` en Escena 7), deduplica cargas en curso y limpia todo con `dispose()` + `forceContextLoss()`.
- **Fallback 2D y `prefers-reduced-motion` (`src/features/film/FallbackFilm2D.tsx`):** reproduce las mismas 7 escenas y textos en HTML/SVG limpio cuando WebGL no está disponible, se pierde el contexto o el sistema solicita movimiento reducido.
- **Audio opcional (`src/features/audio/useAmbientAudio.ts`):** detectado en build-time desde `public/audio/fondo.mp3`. Si falta la pista, se oculta sin generar 404. Si existe, intenta `play()` al iniciar; si el navegador lo bloquea, la película sigue en silencio y aparece el control discreto `Activar música` sin errores técnicos.

---

## 4. Storyboard definitivo implementado (`95.0 s`)

| Escena | Intervalo | Dur. | Fotografías | Dirección visual y cámara |
| --- | --- | ---: | --- | --- |
| **1. El número que lo celebra todo** | `0.0 – 7.0 s` | `7.0 s` | Escultura 3D `35` | Partículas cálidas convergen en el `35` escultórico; dolly-in hacia el centro para abrir paso al álbum. |
| **2. El álbum cobra vida** | `7.0 – 18.0 s` | `11.0 s` | `foto-03` + planos vecinos | Atraviesa el `35` hacia `foto-03` protagonista mientras planos cercanos emergen escalonados en profundidad. |
| **3. Celebraciones y momentos compartidos** | `18.0 – 33.0 s` | `15.0 s` | `foto-03`, `foto-01`, `foto-08`, `foto-14` | Arcos cálidos secuenciales; pausa especial en `foto-08` (`32 — 35`); `foto-14` encuadrada a distancia prudente. |
| **4. Lugares y horizontes** | `33.0 – 49.0 s` | `16.0 s` | `foto-09`, `foto-04`, `foto-02`, `foto-06`, `foto-15` | Recorrido espacial por horizontes diurnos y nocturnos con cambio sutil de atmósfera. |
| **5. Los pequeños momentos también cuentan** | `49.0 – 64.0 s` | `15.0 s` | `foto-07`, `foto-17`, `foto-05`, `foto-10` | Deslizamientos laterales más vivos respetando los colores reales y formato panorámico `2.165:1` de `foto-10`. |
| **6. Un rato más junto al agua** | `64.0 – 78.0 s` | `14.0 s` | `foto-18`, `foto-16`, `foto-12`, `foto-11`, `foto-13` | Atmósfera serena; encuadre completo de `foto-12` (`2.165:1`) y `foto-11` (`0.462:1`); exposición limpia en `foto-13`. |
| **7. La historia continúa** | `78.0 – 95.0 s` | `17.0 s` | **Las 18** alrededor del `35` | Pull-back revelando las 18 fotos alrededor del `35`, mensaje final (`78–85.5 s`), carta (`85.5–93 s`) y reposo `completed` (`93–95 s`). |

---

## 5. Nuevos textos centralizados (editables)

Todos los textos viven fuera de los componentes y de la escena 3D:
- **Guion, mensajes de escena, puente `32 → 35`, carta final y controles:** [`src/content/story.ts`](../src/content/story.ts)
- **Captions y textos `alt` de las 18 fotos:** [`src/content/photos.ts`](../src/content/photos.ts)
- **Título del sitio y configuración de audio:** [`src/content/anniversary.ts`](../src/content/anniversary.ts)

Mensajes principales implementados (sin fechas, lugares, nombres ni anécdotas inventadas):
- **Escena 1:** *«Mamá y papá, esta historia merece una pausa.»*
- **Escena 2:** *«No caben treinta y cinco años en dieciocho fotos, pero cada una guarda un poco de ustedes.»*
- **Escena 3 (beat especial `foto-08`):** `32 — 35` · *«En una de estas fotos quedó guardado el 32. Hoy celebramos el 35.»*
- **Escena 4:** *«Los lugares cambian, las vistas son distintas y cada salida deja algo que merece quedarse.»*
- **Escena 5:** *«No todos los recuerdos necesitan una gran ocasión. A veces una pausa sencilla termina siendo una de las fotos que más nos gusta conservar.»*
- **Escena 6:** *«Entre playas, agua y atardeceres, quedan pequeños instantes que ahora podemos volver a mirar.»*
- **Escena 7 y carta final:** *«35 años juntos — Todo lo que no cabe en una foto sigue vivo en la forma en que caminan juntos.»* + carta breve de 3 párrafos firmada por `Fabio` (editable).

---

## 6. Coordinación multiagente y validaciones ejecutadas

### Ciclo multiagente ejecutado
1. **`photo-curator`:** confirmó 18 fotos únicas (`0` duplicados, `0` omisiones), proporciones nativas y restricciones de encuadre/privacidad (`foto-10` con matrícula difuminada verificada).
2. **`art-director`:** diseñó el storyboard definitivo (`docs/cinematic-storyboard.md`) y el banco de textos editables.
3. **`quality-auditor` (pre y post implementación):** revisó el concepto antes de codificar y realizó auditoría independiente del código H08 (`4` hallazgos altos, `6` medios, `4` bajos — **todos corregidos antes del build final**).
4. **`threejs-tech-reviewer` (revisión técnica 3D):** auditó continuidad de cámara, oclusiones en móvil vertical, presupuesto GPU y asignaciones por frame (`1` crítico, `4` altos, `4` medios, `6` bajos — **todos corregidos y re-verificados en navegador**).

### Comandos obligatorios ejecutados (tras la última corrección)

| Comando | Resultado | Detalle |
| --- | --- | --- |
| `npm run typecheck` | **OK (`exit 0`)** | `tsc -b --noEmit` sin errores. |
| `npm run photos:verify` | **OK (`exit 0`)** | `36` WebP en `public/images/` (`3.35 MB`), `0` chunks de metadatos, `0` archivos prohibidos, `0` cadenas filtradas. |
| `npm run build` | **OK (`exit 0`)** | Vite `8.4.5` compiló `2273` módulos en `869 ms` con `base: '/regalo/'`. |
| `node scripts/verify-public-assets.mjs --dist` | **OK (`exit 0`)** | `dist/` total **`4.51 MB`**, `36` WebP verificados, `0` metadatos, `0` fugas. |

### Pruebas automatizadas y visuales en Chrome headless (`http://127.0.0.1:4173/regalo/`)
- **Errores de consola:** `0` · **Advertencias:** `0` · **Solicitudes HTTP fallidas / 404:** `0` (tanto con WebGL activo como con WebGL deshabilitado `--disable-webgl --disable-webgl2 --disable-gpu`).
- **Desborde horizontal (`scrollWidth > innerWidth`):** `false` en todos los viewports probados (`1440×900`, `1280×720`, `768×1024`, `360×740`, `390×844` y `844×390`).
- **Inicio automático:** comprobado (`t` avanza automáticamente de `1 s → 2 s`, `<canvas>` presente, control de música oculto al no existir `fondo.mp3`).
- **Pausa y reanudación:** comprobado (`t` congelado en `3 s` durante pausa; avanza a `5 s` tras reanudar).
- **Salto al cierre (`Ir al final`):** comprobado (foco trasladado a `#finale-title`, carta + ambos botones caben completos en `1440×900` sin scroll vertical: `lastButtonBottom = 751 / 900 px`, barra de progreso oculta en `completed`).
- **Reinicio (`Volver a vivir nuestra historia`):** comprobado (reinicia en Escena 1 `t = 0`, avanza a `3 s`, foco en botón `Pausar historia`).
- **Recarga de página (`1280×720`):** comprobado (comienza nuevamente desde cero de forma automática).
- **Galería secundaria y `PhotoModal`:** comprobado (`18/18` miniaturas cargadas tras scroll, modal abre correctamente, pulsar `Siguiente` conserva el foco en `Siguiente`, `Escape` cierra, volver mediante `Carta final` renderiza el anfiteatro de Escena 7 detrás de la carta y devuelve foco a `#finale-title`).
- **`prefers-reduced-motion: reduce`:** comprobado (`<canvas>` omitido, `35` SVG limpio, aviso `Vista tranquila activada.`, `0` desbordes).
- **WebGL no disponible (`--disable-webgl --disable-webgl2`):** comprobado (fallback 2D inicia en `35` SVG, muestra fotos con `naturalWidth > 0` y puente `32 — 35`, `0` errores).
- **Audio autoplay bloqueado:** lógica verificada por auditoría de código (`useAmbientAudio.ts` captura el rechazo de `audio.play()`, fija `autoplayBlocked = true` sin detener el film ni mostrar errores técnicos, y habilita el control discreto `Activar música`). No se probó reproducción de audio real porque `public/audio/fondo.mp3` aún no ha sido provisto por el usuario.

---

## 7. Capturas de las pruebas visuales

Todas las capturas fueron generadas sobre el build de producción servido en `/regalo/`:

| Estado probado | Captura |
| --- | --- |
| **Inicio automático — Escena 1 (`35` de partículas, 1440×900)** | ![Inicio automático Escena 1](./qa-h08/01-inicio-automatico-35.webp) |
| **Escena 2 — Primeras fotografías en profundidad (`foto-03`)** | ![Escena 2 foto-03](./qa-h08/02-escena2-primeras-fotos.webp) |
| **Escena 3 — Puente narrativo `32 — 35` (`foto-08`)** | ![Escena 3 puente 32 a 35](./qa-h08/03-escena3-puente-32-35.webp) |
| **Escena 4 — Transición entre capítulos (`Lugares y horizontes`)** | ![Escena 4 horizontes](./qa-h08/04-escena4-horizontes.webp) |
| **Escena 7 — Cierre pull-back (18 fotos alrededor del `35`)** | ![Escena 7 cierre 35](./qa-h08/07-escena7-cierre-35.webp) |
| **Estado `completed` — Carta final y acciones (1440×900)** | ![Estado completado y carta](./qa-h08/08-estado-completado-carta.webp) |
| **Reinicio — Vuelta limpia a Escena 1 (`t = 3 s`)** | ![Reinicio desde Escena 1](./qa-h08/09-reinicio-escena1.webp) |
| **Móvil vertical `360×740` — Inicio automático (`35`)** | ![Móvil 360 Escena 1](./qa-h08/11-movil-360-escena1.webp) |
| **Móvil vertical `390×844` — `foto-10` panorámica sin oclusión** | ![Móvil 390 foto-10](./qa-h08/12-movil-390-foto10-sin-oclusion.webp) |
| **Móvil vertical `390×844` — Anfiteatro completo de las 18 fotos** | ![Móvil 390 Escena 7](./qa-h08/12b-movil-390-escena7-anfiteatro.webp) |
| **`prefers-reduced-motion: reduce` — Vista tranquila 2D** | ![Modo movimiento reducido](./qa-h08/13-reduced-motion-2d.webp) |
| **Sin WebGL — Fallback cinematográfico 2D (`foto-08`)** | ![Fallback 2D sin WebGL](./qa-h08/14-fallback-2d-sin-webgl.webp) |

---

## 8. Estado de publicación

- **Build local y verificación de `dist/`:** aprobados (`0` errores, `base: '/regalo/'` intacto, workflow `.github/workflows/deploy.yml` conservando `build: contents:read + pages:read` y `deploy: pages:write + id-token: write`).
- **Publicación en `main`:** se realiza commit y `git push origin main` (sin `force push`) inmediatamente después de guardar este informe, autorizado explícitamente por el usuario (*«sube los cambios cuando termines»*).
- **Verificación posterior al push:** el sitio quedará actualizado en `https://fabios77.github.io/regalo/` una vez que finalice en verde el workflow **`Deploy to GitHub Pages`** en `https://github.com/FABIOS77/regalo/actions`.
