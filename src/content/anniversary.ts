import type { AnniversaryContent } from './types';

/**
 * Contenido centralizado editable por Fabio.
 * Cambia frases, dedicatoria, firma o pista musical aquí sin tocar la escena 3D ni los componentes.
 *
 * Nota: no se incluyen datos biográficos, fechas, años ni lugares que no hayan sido confirmados.
 */
export const anniversaryContent: AnniversaryContent = {
  siteTitle: '35 años de amor, miles de recuerdos',
  brandLabel: '35 años · Recuerdos',
  heroPhotoId: 'foto-03',

  intro: {
    eyebrow: 'Para mamá y papá',
    title: '35 años de amor, miles de recuerdos',
    subtitle: 'Dieciocho fotografías reunidas para celebrar su camino compartido.',
    enterSilentLabel: 'Abrir nuestro regalo',
    enterWithMusicLabel: 'Entrar con música',
  },

  navigation: {
    allLabel: 'Todas',
    finaleTabLabel: 'Carta final',
    constellationViewLabel: 'Constelación',
    galleryViewLabel: 'Galería',
    skipToContentLabel: 'Saltar al contenido principal',
  },

  controls: {
    previousLabel: 'Anterior',
    nextLabel: 'Siguiente',
    openPhotoLabel: 'Ver fotografía',
    closeModalLabel: 'Cerrar fotografía',
    backToJourneyLabel: 'Volver a recorrer los recuerdos',
    backToStartLabel: 'Volver al inicio',
    desktopHint: 'Usa las flechas del teclado o selecciona un recuerdo.',
    webglFallbackNotice: 'Mostrando la galería en vista editorial.',
    photoCounterLabel: (current: number, total: number) =>
      `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
    imageErrorLabel: 'No se pudo cargar esta fotografía.',
  },

  /**
   * Para añadir música de fondo:
   * 1. Coloca tu archivo propio o con licencia en `public/audio/fondo.mp3`.
   * 2. Con `enabled: 'auto'`, el control de música se activará automáticamente en el siguiente build.
   *    Nunca hay autoplay antes de una acción explícita del usuario.
   */
  audio: {
    enabled: 'auto',
    src: 'audio/fondo.mp3',
    initialVolume: 0.24,
    label: 'Música de fondo',
  },

  finale: {
    eyebrow: 'Un brindis por ustedes',
    title: '35 años juntos',
    greeting: 'Mamá y papá:',
    paragraphs: [
      'Treinta y cinco años no caben en dieciocho fotografías, pero estas imágenes guardan algo muy valioso: la forma en que siguen compartiendo el camino, las mesas, los paisajes y la alegría de estar juntos.',
      'Gracias por el cariño, la compañía y todo lo que han construido juntos. Este pequeño espacio es una manera sencilla de detener el tiempo un momento y celebrar estos años compartidos.',
      'Que vengan muchos más brindis, pausas tranquilas y recuerdos por sumar.',
    ],
    // Cambia "mi cariño" a "nuestro cariño" si firman varias personas.
    closing: 'Con todo mi cariño,',
    signature: 'Fabio',
  },
};
