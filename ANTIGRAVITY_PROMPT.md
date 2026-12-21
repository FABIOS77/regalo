# Instrucción maestra para Google Antigravity

> Proyecto: regalo digital por el 35.º aniversario de los padres de Fabio.  
> Repositorio destino: `https://github.com/FABIOS77/regalo`  
> Nombre de la experiencia: **35 años de amor, miles de recuerdos**.

## Misión

Actúa como **Product Designer, director creativo, arquitecto frontend y tech lead**. Construye una experiencia web conmemorativa de alta calidad, emotiva y visualmente memorable, lista para alojarse como sitio estático en GitHub Pages.

No hagas una galería genérica ni una plantilla de aniversario. El objetivo es que los padres del usuario sientan que entraron a un regalo preparado especialmente para ellos. Las fotografías reales deben ser las protagonistas; el 3D, las partículas, la iluminación, las transiciones y la música deben realzar los recuerdos, nunca competir con ellos.

Trabaja hasta dejar una aplicación funcional, probada localmente, documentada y lista para publicación. No te limites a presentar ideas o wireframes.

## Contexto confirmado

- Es un regalo por el **35.º aniversario** de los padres del usuario.
- Hay aproximadamente **18 fotografías** en la carpeta local `fotos/` o en la ruta de trabajo `regalo/fotos/`. Localiza la carpeta real antes de implementar; no supongas la ruta.
- El usuario reconoce que tiene registros de los años **2023 y 2025**, pero no ha indicado qué archivo corresponde a cada año.
- Los nombres/fechas visibles de WhatsApp y algunas fechas del sistema corresponden a la transferencia o importación al teléfono, no necesariamente al momento en que se tomó la fotografía. En particular, no interpretes `2026-12-21` como fecha real de captura solo porque aparezca en el nombre, la vista del explorador o la fecha de modificación.
- Las fotos que se alcanzan a ver en el inventario general incluyen momentos en pareja, viajes, playas, lugares turísticos, salidas y reuniones/comidas familiares. Confirma las categorías viendo los originales; no inventes quién aparece ni qué evento representa una foto.
- El usuario quiere poder reemplazar fácilmente la música de fondo por otro archivo.
- El repositorio remoto indicado está inicialmente vacío, según el usuario. Comprueba su estado real y la rama remota antes de escribir o publicar.
- La web debe ser estática y desplegable en GitHub Pages. No requiere backend, base de datos ni inicio de sesión.

## Dirección creativa recomendada

### Idea central

**Una constelación de recuerdos:** un espacio cinematográfico y cálido en el que las fotografías aparecen suspendidas en profundidad, distribuidas en una órbita o espiral 3D lenta. La navegación acerca cada recuerdo, revela su imagen completa y permite recorrer la colección con calma.

La experiencia debe combinar:

1. **Portada / invitación.** Una entrada elegante y breve con el texto principal `35 años de amor, miles de recuerdos`, una dedicatoria `Para mamá y papá` (editable) y un botón claro como `Abrir nuestro regalo`.
2. **Universo de recuerdos.** Una escena 3D con las fotografías como marcos flotantes, una órbita elíptica/espiral suave, profundidad, luces tenues, partículas y destellos pequeños. Las fotos deben poder seleccionarse, enfocarse y abrirse en una vista ampliada. Debe existir una navegación accesible alternativa para quien no quiera arrastrar o interactuar con el 3D.
3. **Pequeños capítulos visuales.** Organiza los recuerdos principalmente por tema o atmósfera —por ejemplo, `Viajes y aventuras`, `Momentos compartidos`, `Familia y celebraciones`— según lo que realmente muestren las imágenes. No los fuerces a una cronología si las fechas no están demostradas.
4. **Cierre emocional.** Una composición final donde las fotos se reúnan visualmente, aparezca `35 años juntos` y se revele una carta breve y personal del hijo a sus padres. Incluye un texto editable, sin inventar acontecimientos, anécdotas ni detalles biográficos.

### Estética

- Estilo: editorial cinematográfico, romántico, elegante, íntimo y atemporal; evitar estética infantil, cursi o de plantilla.
- Paleta sugerida: azul noche/grafito cálido, marfil, champagne y dorado tenue. El dorado debe ser acento, no llenar toda la interfaz.
- Tipografía: serif elegante para titulares y sans-serif legible para controles y textos. Cargar las fuentes localmente si se incorporan al proyecto; incluir alternativas de sistema.
- Iluminación ambiental cálida, bokeh sutil, reflejos suaves, profundidad atmosférica y transiciones cuidadas.
- Movimiento pausado, orgánico y coreografiado. Nada de girar las 18 fotos a gran velocidad en un tornado permanente. El movimiento debe sentirse fluido y contemplativo.
- Jerarquía clara: siempre debe quedar claro qué fotografía o texto es el foco de atención.
- No uses fotografías de stock como sustituto de los recuerdos familiares. Los efectos ambientales pueden ser generados con CSS/WebGL.

## Arquitectura y stack preferidos

Empieza con una arquitectura pequeña y mantenible. Para este proyecto se recomienda:

- Vite + React + TypeScript.
- Three.js para una escena 3D aislada y controlada.
- GSAP para coreografiar transiciones y secuencias cinematográficas; utiliza solo los módulos que realmente necesites.
- CSS Modules o CSS organizado por componentes/funcionalidad, con variables de diseño. Evita que la apariencia dependa de una colección excesiva de dependencias visuales.
- `sharp` como herramienta de desarrollo para generar derivados WebP optimizados de las fotos originales.

No añadas backend, autenticación, base de datos, analítica, trackers ni librerías innecesarias. Antes de instalar una dependencia, explica brevemente por qué aporta valor y comprueba su versión/licencia vigentes. No fijes versiones antiguas por costumbre: usa versiones estables compatibles en el momento de la implementación.

### Organización orientativa

Adapta el árbol si una alternativa resulta más simple, pero conserva separación de responsabilidades:

```text
src/
  app/                 # composición raíz y configuración
  components/          # componentes visuales compartidos
  features/
    intro/             # portada e invitación
    memories/          # selección, visor y navegación de fotos
    audio/             # reproductor de ambiente
    finale/            # cierre y dedicatoria
  scene/               # escena Three.js, cámara, luces y tarjetas 3D
  content/             # manifiesto de fotos y textos editables
  styles/              # tokens, estilos globales y responsive
  utils/               # helpers pequeños y testeables
public/
  images/              # solo derivados optimizados y sin metadatos privados
  audio/               # pista local opcional
.agents/
  agents/
  skills/
docs/
```

El contenido editable debe estar centralizado, por ejemplo en `src/content/anniversary.ts` y `src/content/photos.ts`, para que Fabio pueda cambiar frases, captions, orden, categorías o pista musical sin tocar la escena 3D.

## Tratamiento obligatorio de las fotografías y sus fechas

Esta parte es crítica. Antes de animar las imágenes, realiza una auditoría de los originales.

1. Localiza la carpeta de fotos y registra el número real, nombres, extensiones, dimensiones y tamaño de cada archivo.
2. Inspecciona metadatos EXIF/XMP/IPTC usando ExifTool si está disponible. Como mínimo revisa `DateTimeOriginal`, `CreateDate`, `DateCreated`, `ModifyDate`, `OffsetTimeOriginal` y orientación. Registra la etiqueta exacta de la que proviene cualquier fecha asignada.
3. Trata `FileModifyDate`, fechas de creación del sistema, nombre de archivo `WhatsApp Image ...` y fecha de importación/descarga como **fechas de archivo o transferencia**, no como fecha de captura confirmada.
4. Si hay contradicción o falta una fecha de captura confiable, marca el recuerdo como `unknown` o `needs-review`. No ordenes cronológicamente con esa fecha.
5. Los años 2023 y 2025 son pistas proporcionadas por el usuario, pero no asignes esos años a una imagen concreta salvo que el metadato de captura o una confirmación explícita lo respalde.
6. Complementa el inventario con inspección visual humana de las imágenes para asignar categorías descriptivas. No uses reconocimiento facial, no nombres automáticamente a las personas, no infieras relaciones a partir de una cara y no inventes lugares/eventos.
7. Genera `docs/photo-inventory.md` con una tabla de las 18 fotografías (o el total real), fecha encontrada, fuente de fecha, nivel de confianza, dimensiones, categoría visual propuesta y observaciones. Indica de forma visible qué elementos requieren confirmación.
8. Genera un manifiesto editable que separe los datos, por ejemplo:

```ts
 type PhotoDateStatus = 'verified' | 'approximate' | 'unknown' | 'needs-review';
 interface MemoryPhoto {
   id: string;
   src: string;
   thumbnail?: string;
   alt: string;
   caption: string;
   category: string;
   dateLabel?: string;
   dateStatus: PhotoDateStatus;
   sortOrder: number;
 }
```

9. Conserva intactos los originales: no renombres, muevas, borres ni sobrescribas archivos de `fotos/`.
10. Genera derivados WebP dentro de `public/images/` (por ejemplo, miniatura y versión de visualización) con orientación corregida, compresión equilibrada y metadatos EXIF/XMP/IPTC/GPS eliminados. Nunca publiques los originales sin revisar sus metadatos.
11. No envíes fotografías familiares a servicios externos de análisis ni a APIs de terceros.
12. Si la fecha es desconocida, muestra caption/categoría o ningún dato de fecha. Nunca muestres `2026-12-21` como si fuera el día del recuerdo solo porque figure en el nombre de WhatsApp.

Si las fechas no son confiables, el diseño debe funcionar perfectamente como recorrido temático y emocional, sin una línea de tiempo falsa.

## Experiencia 3D e interacción

- Crear una escena 3D real, no solo una rotación CSS que se anuncie como 3D.
- Representar las fotografías como tarjetas/marcos en una distribución orbital o espiral con posiciones y profundidades controladas.
- Mantener una tarjeta protagonista o seleccionada; la interacción no debe producir una nube caótica.
- Permitir selección por clic/tap, siguiente/anterior y abrir/cerrar la foto ampliada. Añadir gesto de arrastre solo como mejora, nunca como único mecanismo.
- Animar entrada, transición entre capítulos y cierre con timelines GSAP que puedan pausarse/revertirse correctamente.
- Añadir parallax muy moderado, partículas discretas y destellos con límites de cantidad.
- Respetar `prefers-reduced-motion`; en ese modo usar transiciones discretas o estáticas.
- Si WebGL no está disponible, falla la inicialización o el dispositivo es limitado, ofrecer fallback 2D funcional y elegante, no una pantalla vacía.
- Gestionar el ciclo de vida de Three.js: listeners, `setAnimationLoop`, texturas, geometrías, materiales y renderer deben limpiarse correctamente al desmontar. Pausar animación cuando la pestaña esté oculta o la escena esté fuera de vista cuando corresponda.
- Limitar el pixel ratio y la carga simultánea de texturas; cargar imágenes de manera progresiva/lazy.

## Música de fondo

- La pista debe ser local y fácil de reemplazar: `public/audio/fondo.mp3`.
- Centraliza la configuración de audio en un archivo editable. Cambiar la música debe requerir reemplazar ese archivo, sin reescribir lógica.
- No intentes reproducir audio automáticamente antes de una acción del usuario. La reproducción debe iniciarse mediante el botón de entrada o un control explícito, porque los navegadores pueden bloquear autoplay sin interacción.
- Añade controles visibles y discretos de reproducir/pausar y silenciar/activar, indicador de estado y volumen inicial bajo/moderado.
- Maneja rechazos de `audio.play()` sin romper la experiencia.
- Si no existe una pista, la experiencia debe funcionar sin música y sin errores; documenta dónde colocar el archivo.
- No descargues ni incorpores música comercial sin licencia. El usuario elegirá una pista propia o con permiso de uso.

## Accesibilidad, responsive y rendimiento

- Diseño mobile-first; validar como mínimo anchos de 360, 390, 768, 1280 y 1440 px.
- Controles reales con teclado, foco visible, etiquetas accesibles, textos alternativos útiles y contraste suficiente.
- Modal/visor de fotografía: cierre con Escape, foco controlado y retorno del foco al control que lo abrió.
- No depender exclusivamente de color, hover, arrastre, canvas o sonido para entender/navegar.
- El canvas decorativo debe estar correctamente oculto a tecnologías de asistencia si el contenido equivalente existe en HTML.
- Usar carga diferida donde sea apropiado, tamaños de imagen razonables, fuentes optimizadas, evitar layout shift y limpiar listeners/animaciones.
- Comprobar que no haya scroll horizontal, tarjetas cortadas, textos ilegibles ni botones demasiado pequeños en móvil.
- Probar `prefers-reduced-motion`, WebGL desactivado/no disponible y audio ausente.

## GitHub Pages y privacidad

Repositorio: `https://github.com/FABIOS77/regalo`

- Verifica `git remote -v`, rama actual, rama por defecto y contenido remoto antes de cambiar nada.
- Configura Vite con `base: '/regalo/'` para un sitio de proyecto, comprobando que todas las rutas a fotos, audio, fuentes y assets funcionen desde esa subruta.
- Configura despliegue mediante GitHub Actions en `.github/workflows/deploy.yml`, usando el flujo oficial actual recomendado para Vite y GitHub Pages.
- Incluye scripts previsibles: `dev`, `build`, `preview`, y tests/lint/typecheck si se implementan.
- Ejecuta build de producción y verifica el resultado servido en preview. Comprueba también las rutas resultantes y los recursos faltantes.
- Documenta cómo activar GitHub Pages desde Settings → Pages → GitHub Actions.
- No guardes tokens, claves ni secretos en el repositorio.
- **No hagas push ni publiques el sitio todavía.** Primero entrega un informe de qué archivos fotográficos optimizados quedarían públicos, el tamaño total, el estado de los metadatos privados y el resultado de las pruebas. Espera la aprobación explícita de Fabio para el primer push/publicación.
- No afirmes que una web es privada por tener una URL difícil de adivinar o por incluir una pantalla de contraseña en frontend. GitHub Pages publica el contenido del sitio en Internet incluso cuando el repo es privado.

## Coordinación multiagente

Usa el agente principal como **orquestador e integrador**. Invoca los subagentes del repositorio cuando estén disponibles:

- `photo-curator`: inspección de originales, metadatos, inventario visual y manifiesto; no modifica originales.
- `art-director`: propuesta de dirección de arte, secuencia narrativa y textos; no implementa componentes.
- `quality-auditor`: revisión final independiente de accesibilidad, responsive, rendimiento, errores y riesgos de privacidad; no rehace la aplicación.

Puedes delegar investigación y auditoría en paralelo. **No permitas que varios agentes editen simultáneamente los mismos archivos.** La implementación y la integración de la escena deben tener un responsable claro. Pide resultados estructurados a cada agente y resuelve discrepancias antes de integrarlos.

## Fases de trabajo

### Fase 0 — Reconocimiento sin modificar originales
- Inspeccionar estructura local, `fotos/`, `git status`, remote y rama.
- Leer `AGENTS.md` y todas las skills aplicables.
- Ejecutar auditoría de fotos y generar inventario/contact sheet local.
- Entregar un resumen inicial de cuántas fotos se encontraron, qué fechas son verificables y cuáles no.

### Fase 1 — Dirección visual y arquitectura
- Obtener propuesta del art director.
- Definir storyboard, design tokens, estructura, contenido editable y estrategia 3D/fallback.
- Registrar decisiones técnicas breves en `docs/architecture-decisions.md`.

### Fase 2 — Implementación
- Inicializar Vite/React/TypeScript si el repo no tiene aplicación.
- Procesar copias optimizadas de fotos y generar manifiesto.
- Implementar portada, escena 3D, navegación/visor, capítulos, audio opcional y cierre.
- Implementar responsive, accesibilidad y fallback 2D.

### Fase 3 — Validación visual y técnica
- Ejecutar typecheck/lint/test/build disponibles.
- Levantar preview local y utilizar el subagente/browser de Antigravity si está disponible para probar interacciones y capturar screenshots.
- Inspeccionar consola, peticiones fallidas y rutas de assets.
- Revisar los tamaños objetivo, el modo de movimiento reducido, audio ausente y fallback WebGL.
- Invocar `quality-auditor` para una revisión independiente y corregir hallazgos críticos/altos.

### Fase 4 — Entrega lista para publicar
Crear `docs/DELIVERY_REPORT.md` con:
- resumen del concepto implementado;
- arquitectura y dependencias;
- cantidad y nombres de fotos usadas;
- inventario de fechas: verificadas, aproximadas, desconocidas y pendientes;
- proceso de eliminación de metadatos privados;
- ubicación exacta para cambiar textos y música;
- comandos ejecutados y resultados de build/tests;
- validaciones responsive/accesibilidad/browser;
- archivos que serán públicos en GitHub Pages;
- instrucciones exactas para aprobar y hacer el primer push/publicación;
- limitaciones reales pendientes.

## Criterios de aceptación

La entrega no está terminada hasta que:

- La experiencia completa se puede recorrer de principio a fin sin errores.
- Las 18 fotografías originales (o el total real encontrado) están representadas, sin duplicaciones accidentales ni imágenes rotas.
- No hay fechas inventadas ni se usa la fecha de transferencia como fecha del recuerdo.
- Las fotografías pueden abrirse, cerrarse y navegarse de forma fiable con mouse, teclado y touch.
- El 3D tiene profundidad perceptible, movimiento suave y fallback 2D usable.
- La música se puede activar/desactivar y reemplazar en una ruta documentada; no hay autoplay forzado.
- Móvil, escritorio, movimiento reducido y ausencia de WebGL/audio se manejan correctamente.
- `npm run build` termina sin errores y no hay errores de consola ni solicitudes 404 en preview.
- La configuración de Pages usa correctamente `/regalo/`.
- Existe `docs/DELIVERY_REPORT.md` y no se ha publicado nada sin revisar primero la privacidad de las fotografías.

## Instrucción para comenzar

Lee primero este documento, `AGENTS.md`, las skills y los subagentes. Después ejecuta la Fase 0. Continúa con el proyecto completo sin pedir al usuario decisiones que puedan resolverse con buen criterio y dejarse configurables. Si una frase, fecha o categoría no está demostrada, márcala como editable/pendiente en lugar de inventarla. Prioriza una experiencia emotiva, pulida y funcional sobre acumular efectos por acumular.
