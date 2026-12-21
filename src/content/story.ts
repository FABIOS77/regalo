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
 * Las 22 fotografías comparten un presupuesto total fijo (`175.2 s`) normalizado por
 * `buildFilmTimeline` para mantener la sincronía exacta con `public/audio/fondo.mp3`
 * sin pausas estáticas ni estancamientos.
 *
 * Regla de veracidad:
 * - No se inventan nombres ni anécdotas.
 * - La referencia `32 -> 35` en `foto-08` alude únicamente al número visible en el pastel.
 */
const storySceneDrafts: readonly StorySceneDraft[] = [
  {
    id: 'el-numero',
    order: 1,
    label: 'El número que lo celebra todo',
    shortLabel: '35 años',
    statement: 'Mamá y papá, esta historia merece una pausa.',
    readingDurationSec: 4.0,
    beats: [],
  },
  {
    id: 'album-cobra-vida',
    order: 2,
    label: 'Donde empezó todo',
    shortLabel: 'El comienzo',
    epigraph: 'Todo lo que hoy celebramos empezó en un abrazo.',
    beats: [
      { photoId: 'foto-20' },
      { photoId: 'foto-21' },
      { photoId: 'foto-22' },
    ],
  },
  {
    id: 'celebraciones',
    order: 3,
    label: 'Celebraciones y momentos compartidos',
    shortLabel: 'Celebraciones',
    epigraph: 'Brindis, luz cálida y el placer de celebrar juntos.',
    beats: [
      { photoId: 'foto-03' },
      { photoId: 'foto-01' },
      {
        photoId: 'foto-08',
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
    epigraph: 'Cada salida y cada paisaje dejan algo que merece quedarse.',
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
    epigraph: 'A veces una pausa sencilla deja el recuerdo más bonito.',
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
    epigraph: 'Entre el mar y la tarde, pequeños instantes para volver.',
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
    readingDurationSec: 16.0,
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
