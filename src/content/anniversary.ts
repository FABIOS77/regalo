import type { AnniversaryContent } from './types';

/**
 * Configuración general editable por Fabio.
 * Los textos del cortometraje (7 escenas, subtítulos especiales, carta y botones)
 * viven en `src/content/story.ts`. Los captions por foto viven en `src/content/photos.ts`.
 *
 * Nota: no se incluyen datos biográficos, fechas, años ni lugares que no hayan sido confirmados.
 */
export const anniversaryContent: AnniversaryContent = {
  siteTitle: 'Todo lo que no cabe en una foto — 35 años',
  brandLabel: '35 años',
  fullTitle: '35 años juntos',
  shortTitle: '35 años',
  heroPhotoId: 'foto-03',

  navigation: {
    allLabel: 'Todas',
    finaleTabLabel: 'Carta final',
    backToFilmLabel: 'Volver a la película',
    backToFilmShortLabel: 'Película',
    skipToContentLabel: 'Saltar al contenido principal',
  },

  controls: {
    previousLabel: 'Anterior',
    nextLabel: 'Siguiente',
    openPhotoLabel: 'Ver fotografía',
    closeModalLabel: 'Cerrar fotografía',
    webglFallbackNotice: 'Mostrando la historia en vista editorial.',
    photoCounterLabel: (current: number, total: number) =>
      `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
    imageErrorLabel: 'No se pudo cargar esta fotografía.',
  },

  /**
   * Para añadir música de fondo:
   * 1. Coloca tu archivo propio o con licencia en `public/audio/fondo.mp3`.
   * 2. Con `enabled: 'auto'`, se detectará automáticamente en el siguiente build.
   * 3. Al abrir la página se intenta reproducción suave; si el navegador la bloquea,
   *    la película continúa en silencio y muestra un control discreto para activarla.
   */
  audio: {
    enabled: 'auto',
    src: 'audio/fondo.mp3',
    initialVolume: 0.24,
    label: 'Música de fondo',
  },
};
