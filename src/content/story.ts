import type { StorySceneDefinition } from './types';

/**
 * Guion cinematográfico editable (H08 — «Todo lo que no cabe en una foto»).
 * Todos los tiempos están en segundos y comparten un único reloj maestro (0 .. 95 s).
 *
 * Regla de veracidad:
 * - No se inventan fechas, años, ciudades, nombres ni anécdotas.
 * - La referencia `32 -> 35` en `foto-08` alude únicamente al número visible en el pastel,
 *   nunca a una fecha de captura.
 */
export const storyContent = {
  filmTitle: 'Todo lo que no cabe en una foto',
  eyebrow: '35 años · Para mamá y papá',
  totalDurationSec: 95,
  endingStartSec: 78,
  letterRevealSec: 85.5,
  completedSec: 93,

  scenes: [
    {
      id: 'el-numero',
      order: 1,
      startSec: 0,
      endSec: 7,
      label: 'El número que lo celebra todo',
      statement: 'Mamá y papá, esta historia merece una pausa.',
      beats: [],
    },
    {
      id: 'album-cobra-vida',
      order: 2,
      startSec: 7,
      endSec: 18,
      label: 'El álbum cobra vida',
      statement:
        'No caben treinta y cinco años en dieciocho fotos, pero cada una guarda un poco de ustedes.',
      beats: [
        {
          photoId: 'foto-03',
          startSec: 7,
          endSec: 18,
          subtitleOverride:
            'No caben treinta y cinco años en dieciocho fotos, pero cada una guarda un poco de ustedes.',
        },
      ],
    },
    {
      id: 'celebraciones',
      order: 3,
      startSec: 18,
      endSec: 33,
      label: 'Celebraciones y momentos compartidos',
      epigraph: 'Brindis, luz cálida y el placer de sentarse a celebrar.',
      beats: [
        { photoId: 'foto-03', startSec: 18, endSec: 21 },
        { photoId: 'foto-01', startSec: 21, endSec: 24.5 },
        {
          photoId: 'foto-08',
          startSec: 24.5,
          endSec: 29.5,
          numberBridge: {
            from: '32',
            to: '35',
            message: 'En una de estas fotos quedó guardado el 32. Hoy celebramos el 35.',
          },
        },
        { photoId: 'foto-14', startSec: 29.5, endSec: 33 },
      ],
    },
    {
      id: 'lugares-horizontes',
      order: 4,
      startSec: 33,
      endSec: 49,
      label: 'Lugares y horizontes',
      epigraph:
        'Los lugares cambian, las vistas son distintas y cada salida deja algo que merece quedarse.',
      beats: [
        { photoId: 'foto-09', startSec: 33, endSec: 36.4 },
        { photoId: 'foto-04', startSec: 36.4, endSec: 39.4 },
        { photoId: 'foto-02', startSec: 39.4, endSec: 42.6 },
        { photoId: 'foto-06', startSec: 42.6, endSec: 45.6 },
        { photoId: 'foto-15', startSec: 45.6, endSec: 49 },
      ],
    },
    {
      id: 'pequenos-momentos',
      order: 5,
      startSec: 49,
      endSec: 64,
      label: 'Los pequeños momentos también cuentan',
      epigraph:
        'No todos los recuerdos necesitan una gran ocasión. A veces una pausa sencilla termina siendo una de las fotos que más nos gusta conservar.',
      beats: [
        { photoId: 'foto-07', startSec: 49, endSec: 52.5 },
        { photoId: 'foto-17', startSec: 52.5, endSec: 56 },
        { photoId: 'foto-05', startSec: 56, endSec: 59.8 },
        { photoId: 'foto-10', startSec: 59.8, endSec: 64 },
      ],
    },
    {
      id: 'junto-al-agua',
      order: 6,
      startSec: 64,
      endSec: 78,
      label: 'Un rato más junto al agua',
      epigraph:
        'Entre playas, agua y atardeceres, quedan pequeños instantes que ahora podemos volver a mirar.',
      beats: [
        { photoId: 'foto-18', startSec: 64, endSec: 66.5 },
        { photoId: 'foto-16', startSec: 66.5, endSec: 69 },
        { photoId: 'foto-12', startSec: 69, endSec: 71.8 },
        { photoId: 'foto-11', startSec: 71.8, endSec: 74.6 },
        { photoId: 'foto-13', startSec: 74.6, endSec: 78 },
      ],
    },
    {
      id: 'la-historia-continua',
      order: 7,
      startSec: 78,
      endSec: 95,
      label: 'La historia continúa',
      statement:
        'Todo lo que no cabe en una foto sigue vivo en la forma en que caminan juntos.',
      beats: [],
    },
  ] satisfies StorySceneDefinition[],

  finale: {
    eyebrow: 'Un brindis por ustedes',
    title: '35 años juntos',
    greeting: 'Mamá y papá:',
    paragraphs: [
      'Estas dieciocho fotos no cuentan toda su historia, y ni falta hace. Alcanzan para ver lo más bonito: la calma en una mesa compartida, la risa en una pausa cualquiera y la manera en que siguen mirando el horizonte el uno junto al otro.',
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

export const SCENE_MARKERS_SEC: readonly number[] = storyContent.scenes
  .slice(1)
  .map((scene) => scene.startSec);

export function getSceneAtTime(timeSec: number): StorySceneDefinition {
  const clamped = Math.max(0, Math.min(storyContent.totalDurationSec, timeSec));
  for (let i = storyContent.scenes.length - 1; i >= 0; i -= 1) {
    if (clamped >= storyContent.scenes[i].startSec) {
      return storyContent.scenes[i];
    }
  }
  return storyContent.scenes[0];
}

export function getBeatAtTime(timeSec: number) {
  const scene = getSceneAtTime(timeSec);
  if (scene.beats.length === 0) return { scene, beat: null };
  for (const beat of scene.beats) {
    if (timeSec >= beat.startSec && timeSec < beat.endSec) {
      return { scene, beat };
    }
  }
  return { scene, beat: scene.beats[scene.beats.length - 1] };
}
