import {
  buildFilmTimeline,
  findAdjacentBeatStart,
  findBeatAtTime,
  findSceneAtTime,
} from '../features/film/filmTimeline';
import { photosById } from './photos';
import type { ComputedFilmTimeline, StorySceneDefinition, StorySceneDraft } from './types';

/**
 * Guion cinematográfico editable («Todo lo que no cabe en una foto»).
 * Las duraciones se calculan automáticamente a partir de la longitud de lectura de cada mensaje
 * mediante `buildFilmTimeline` en `src/features/film/filmTimeline.ts` (ritmo pausado de 2.3 palabras/s).
 *
 * Regla de veracidad:
 * - No se inventan fechas, años, ciudades, nombres ni anécdotas.
 * - La referencia `32 -> 35` en `foto-08` alude únicamente al número visible en el pastel,
 *   nunca a una fecha de captura.
 */
const storySceneDrafts: readonly StorySceneDraft[] = [
  {
    id: 'el-numero',
    order: 1,
    label: 'El número que lo celebra todo',
    shortLabel: '35 años',
    statement: 'Mamá y papá, esta historia merece una pausa.',
    readingDurationSec: 4.8,
    beats: [],
  },
  {
    id: 'album-cobra-vida',
    order: 2,
    label: 'El álbum cobra vida',
    shortLabel: 'El álbum',
    statement:
      'No caben treinta y cinco años en estas imágenes, pero cada una guarda un poco de ustedes.',
    beats: [
      {
        photoId: 'foto-03',
        readingDurationSec: 7.0,
        subtitleOverride:
          'No caben treinta y cinco años en estas imágenes, pero cada una guarda un poco de ustedes.',
      },
    ],
  },
  {
    id: 'celebraciones',
    order: 3,
    label: 'Celebraciones y momentos compartidos',
    shortLabel: 'Celebraciones',
    epigraph: 'Brindis, luz cálida y el placer de sentarse a celebrar.',
    beats: [
      { photoId: 'foto-03', readingDurationSec: 6.2 },
      { photoId: 'foto-01', readingDurationSec: 5.2 },
      {
        photoId: 'foto-08',
        minDurationSec: 9.0,
        numberBridge: {
          from: '32',
          to: '35',
          message: 'En una de estas fotos quedó guardado el 32. Hoy celebramos el 35.',
        },
      },
      { photoId: 'foto-14' },
      { photoId: 'foto-19' },
    ],
  },
  {
    id: 'lugares-horizontes',
    order: 4,
    label: 'Lugares y horizontes',
    shortLabel: 'Horizontes',
    epigraph:
      'Los lugares cambian, las vistas son distintas y cada salida deja algo que merece quedarse.',
    beats: [
      { photoId: 'foto-09' },
      { photoId: 'foto-04' },
      { photoId: 'foto-02' },
      { photoId: 'foto-06' },
      { photoId: 'foto-15' },
    ],
  },
  {
    id: 'pequenos-momentos',
    order: 5,
    label: 'Los pequeños momentos también cuentan',
    shortLabel: 'Pequeños momentos',
    epigraph:
      'No todos los recuerdos necesitan una gran ocasión. A veces una pausa sencilla termina siendo una de las fotos que más nos gusta conservar.',
    beats: [
      { photoId: 'foto-07' },
      { photoId: 'foto-17' },
      { photoId: 'foto-05' },
      { photoId: 'foto-10' },
    ],
  },
  {
    id: 'junto-al-agua',
    order: 6,
    label: 'Un rato más junto al agua',
    shortLabel: 'Junto al agua',
    epigraph:
      'Entre playas, agua y atardeceres, quedan pequeños instantes que ahora podemos volver a mirar.',
    beats: [
      { photoId: 'foto-18' },
      { photoId: 'foto-16' },
      { photoId: 'foto-12' },
      { photoId: 'foto-11' },
      { photoId: 'foto-13' },
    ],
  },
  {
    id: 'la-historia-continua',
    order: 7,
    label: 'La historia continúa',
    shortLabel: '35 años juntos',
    statement:
      'Todo lo que no cabe en una foto sigue vivo en la forma en que caminan juntos.',
    minDurationSec: 17.0,
    beats: [],
  },
];

export const filmTimeline: ComputedFilmTimeline = buildFilmTimeline(storySceneDrafts, photosById);

export const storyContent = {
  filmTitle: 'Todo lo que no cabe en una foto',
  eyebrow: '35 años · Para mamá y papá',
  totalDurationSec: filmTimeline.totalDurationSec,
  endingStartSec: filmTimeline.endingStartSec,
  letterRevealSec: filmTimeline.letterRevealSec,
  completedSec: filmTimeline.completedSec,

  scenes: filmTimeline.scenes,

  finale: {
    eyebrow: 'Un brindis por ustedes',
    title: '35 años juntos',
    greeting: 'Mamá y papá:',
    paragraphs: [
      'Estas fotografías no cuentan toda su historia, y ni falta hace. Alcanzan para ver lo más bonito: la calma en una mesa compartida, la risa en una pausa cualquiera y la manera en que siguen mirando el horizonte el uno junto al otro.',
      'Gracias por el cariño constante, por la compañía que sostienen cada día y por enseñarnos, sin discursos, cómo se cuida un camino compartido.',
      'Que el 35 sea solo otra parada para seguir brindando, mirando el agua y sumando días que valgan la pena recordar.',
    ],
    // Cambia "mi cariño" a "nuestro cariño" si firman varias personas.
    closing: 'Con todo mi cariño,',
    signature: 'Fabio',
    actions: {
      replayLabel: 'Volver a vivir nuestra historia',
      exploreLabel: 'Explorar las fotografías con calma',
    },
  },

  hud: {
    playLabel: 'Reproducir historia',
    pauseLabel: 'Pausar historia',
    prevBeatLabel: 'Recuerdo anterior',
    nextBeatLabel: 'Siguiente recuerdo',
    muteLabel: 'Silenciar música',
    unmuteLabel: 'Activar música',
    enableMusicLabel: 'Activar música',
    skipToEndingLabel: 'Ir al final',
    skipShortLabel: 'Final',
    progressLabel: 'Progreso del cortometraje',
    reducedMotionNotice: 'Vista tranquila activada.',
    loadingLabel: 'Preparando recuerdos…',
  },
} as const;

export const SCENE_MARKERS_SEC: readonly number[] = filmTimeline.sceneMarkersSec;

export function getSceneAtTime(timeSec: number): StorySceneDefinition {
  return findSceneAtTime(filmTimeline, timeSec);
}

export function getBeatAtTime(timeSec: number) {
  return findBeatAtTime(filmTimeline, timeSec);
}

export function getAdjacentBeatStart(timeSec: number, direction: -1 | 1): number {
  return findAdjacentBeatStart(filmTimeline, timeSec, direction);
}
