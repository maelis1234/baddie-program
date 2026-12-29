import type { CardioBlock, Exercise, SessionId, SessionTemplate, Zone } from './types'

/** Ordre d'affichage des zones du corps. */
export const ZONES: Zone[] = [
  'Dos',
  'Épaules',
  'Poitrine',
  'Bras',
  'Fessiers',
  'Quadriceps',
  'Ischios',
  'Intérieur des cuisses',
  'Abdos',
]

export const ZONE_EMOJI: Record<Zone, string> = {
  Dos: '🦋',
  Épaules: '💪',
  Poitrine: '✨',
  Bras: '💅',
  Fessiers: '🍑',
  Quadriceps: '🦵',
  Ischios: '🦵',
  'Intérieur des cuisses': '🦵',
  Abdos: '🔥',
}

/** Zone principale travaillée par chaque exercice. */
export const EXERCISE_ZONE: Record<string, Zone> = {
  'tirage-vertical': 'Dos',
  'rowing-machine': 'Dos',
  'rowing-penche': 'Dos',
  'developpe-epaules': 'Épaules',
  'elevations-laterales': 'Épaules',
  'developpe-couche': 'Poitrine',
  'developpe-incline': 'Poitrine',
  ecarte: 'Poitrine',
  'curl-biceps': 'Bras',
  'kickback-triceps': 'Bras',
  'extension-triceps': 'Bras',
  'hip-thrust': 'Fessiers',
  'leg-press-pieds-hauts': 'Fessiers',
  'step-down': 'Fessiers',
  abducteur: 'Fessiers',
  'squat-goblet': 'Quadriceps',
  'leg-press': 'Quadriceps',
  'souleve-roumain': 'Ischios',
  'leg-curl-allonge': 'Ischios',
  'hip-adductor': 'Intérieur des cuisses',
  'crunch-machine': 'Abdos',
  planche: 'Abdos',
  'gainage-lateral': 'Abdos',
}

const CARDIO_HAUT: CardioBlock[] = [
  { machine: 'stepper', minutes: 20, label: 'Stepper (escaliers)' },
]

const PLANCHE: Exercise = {
  id: 'planche',
  name: 'Planche sur les avant-bras',
  sets: 1,
  repsMin: 60,
  repsMax: 60,
  restSec: 45,
  bodyweight: true,
  timed: true,
  tip: 'Coudes sous les épaules, corps bien aligné, fesses et abdos serrés. Respire normalement. Si tu lâches avant la minute, pose les genoux quelques secondes et repars.',
}

const GAINAGE_LATERAL: Exercise = {
  id: 'gainage-lateral',
  name: 'Gainage latéral',
  sets: 2,
  repsMin: 30,
  repsMax: 30,
  restSec: 45,
  perSide: true,
  bodyweight: true,
  timed: true,
  tip: 'Coude sous l’épaule, hanches hautes. Pose le genou du bas si c’est trop dur.',
}

const CARDIO_JAMBES: CardioBlock[] = [{ machine: 'tapis', minutes: 20, label: 'Tapis incliné' }]

export const PROGRAM: SessionTemplate[] = [
  {
    id: 1,
    duration: '1h05',
    title: 'Dos & épaules',
    shortTitle: 'Dos & épaules',
    emoji: '💪',
    cardio: CARDIO_HAUT,
    exercises: [
      {
        id: 'tirage-vertical',
        name: 'Tirage vertical à la poulie',
        sets: 4,
        repsMin: 10,
        repsMax: 10,
        restSec: 90,
      },
      {
        id: 'rowing-machine',
        name: 'Seated row (rowing assis à la machine)',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
        tip: 'Poitrine collée à l’appui, tire les poignées en ramenant les coudes vers l’arrière et serre les omoplates 1 s. Reviens doucement, sans hausser les épaules.',
      },
      {
        id: 'developpe-epaules',
        name: 'Développé épaules haltères assise',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
      },
      {
        id: 'elevations-laterales',
        name: 'Élévations latérales haltères',
        sets: 3,
        repsMin: 12,
        repsMax: 15,
        restSec: 60,
      },
      {
        id: 'curl-biceps',
        name: 'Curl biceps haltères',
        sets: 2,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
        light: true,
        superset: 'a',
      },
      {
        id: 'kickback-triceps',
        name: 'Kickback triceps haltères',
        sets: 2,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
        light: true,
        superset: 'b',
      },
      PLANCHE,
    ],
  },
  {
    id: 2,
    duration: '1h05',
    title: 'Jambes : quadriceps',
    shortTitle: 'Quadriceps',
    emoji: '🦵',
    cardio: CARDIO_JAMBES,
    exercises: [
      {
        id: 'squat-goblet',
        name: 'Squat goblet haltère',
        sets: 4,
        repsMin: 8,
        repsMax: 10,
        restSec: 90,
        tip: 'Descends en 2–3 s, dos droit, genoux dans l’axe des pieds, aussi bas que tu peux sans gêne au genou. Pousse dans les talons pour remonter.',
      },
      {
        id: 'leg-press',
        name: 'Leg press assise',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
        tip: 'Pousse jusqu’à avoir les jambes presque tendues, en gardant un léger pli aux genoux : ne les verrouille jamais. Reviens doucement jusqu’à 90° environ, sans que tes fesses décollent du siège.',
      },
      {
        id: 'hip-thrust',
        name: 'Hip thrust',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
        tip: 'Menton rentré, regard devant toi. Pousse dans les talons et monte jusqu’à aligner genoux, hanches et épaules, sans creuser le bas du dos. Serre fort les fesses 1 s en haut, puis redescends en 2 s.',
      },
      {
        id: 'souleve-roumain',
        name: 'RDL haltères (soulevé de terre roumain)',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
        tip: 'Genoux légèrement fléchis et immobiles. Recule les fesses en descendant les haltères le long des jambes, dos bien plat, jusqu’à sentir l’arrière des cuisses s’étirer. Remonte en serrant les fesses.',
      },
      { id: 'hip-adductor', name: 'Hip adductor', sets: 3, repsMin: 15, repsMax: 15, restSec: 60 },
    ],
  },
  {
    id: 3,
    duration: '1h05',
    title: 'Poitrine & triceps',
    shortTitle: 'Poitrine & triceps',
    emoji: '✨',
    cardio: CARDIO_HAUT,
    exercises: [
      {
        id: 'developpe-couche',
        name: 'Développé couché haltères',
        sets: 4,
        repsMin: 10,
        repsMax: 10,
        restSec: 90,
      },
      {
        id: 'rowing-penche',
        name: 'Rowing haltères buste penché',
        sets: 3,
        repsMin: 12,
        repsMax: 12,
        restSec: 90,
      },
      {
        id: 'developpe-incline',
        name: 'Développé incliné haltères',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
      },
      {
        id: 'ecarte',
        name: 'Écarté haltères sur banc',
        sets: 2,
        repsMin: 12,
        repsMax: 15,
        restSec: 60,
        superset: 'a',
      },
      {
        id: 'extension-triceps',
        name: 'Extension triceps allongée aux haltères',
        sets: 2,
        repsMin: 12,
        repsMax: 15,
        restSec: 60,
        light: true,
        superset: 'b',
      },
      GAINAGE_LATERAL,
    ],
  },
  {
    id: 4,
    duration: '1h05',
    title: 'Jambes : fessiers & ischios',
    shortTitle: 'Fessiers & ischios',
    emoji: '🍑',
    cardio: CARDIO_JAMBES,
    exercises: [
      {
        id: 'hip-thrust',
        name: 'Hip thrust',
        sets: 4,
        repsMin: 8,
        repsMax: 10,
        restSec: 90,
        tip: 'Menton rentré, regard devant toi. Pousse dans les talons et monte jusqu’à aligner genoux, hanches et épaules, sans creuser le bas du dos. Serre fort les fesses 1 s en haut, puis redescends en 2 s.',
      },
      {
        id: 'leg-curl-allonge',
        name: 'Leg curl allongé',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
        tip: 'Hanches collées au banc, ramène les talons vers les fesses en 1 s, puis redescends en 2–3 s. Tu dois sentir l’arrière des cuisses.',
      },
      {
        id: 'leg-press-pieds-hauts',
        name: 'Leg press assise pieds hauts',
        sets: 3,
        repsMin: 12,
        repsMax: 12,
        restSec: 90,
        tip: 'Pousse avec les talons jusqu’à avoir les jambes presque tendues, sans verrouiller les genoux. Reviens jusqu’à 90° environ, fesses collées au siège.',
      },
      {
        id: 'abducteur',
        name: 'Abducteur machine',
        sets: 3,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
      },
      {
        id: 'step-down',
        name: 'Step-down sur banc avec haltère',
        sets: 2,
        repsMin: 10,
        repsMax: 12,
        restSec: 60,
        perSide: true,
        tip: 'Descends lentement en 2–3 s en pliant la jambe d’appui, hanches vers l’arrière, jusqu’à effleurer le sol avec le talon libre, puis remonte en poussant dans le talon. Genou dans l’axe du pied, sans douleur : sinon, prends une marche plus basse.',
      },
      {
        id: 'crunch-machine',
        name: 'Crunch machine',
        sets: 2,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
      },
    ],
  },
]

export function getSession(id: SessionId): SessionTemplate {
  const session = PROGRAM.find((s) => s.id === id)
  if (!session) throw new Error(`Séance inconnue : ${id}`)
  return session
}

/** La même séance en semaine légère : la moitié des séries (arrondie au-dessus), mêmes charges. */
export function lightSession(session: SessionTemplate): SessionTemplate {
  return {
    ...session,
    exercises: session.exercises.map((e) => ({ ...e, sets: Math.ceil(e.sets / 2) })),
  }
}

export function totalSets(session: SessionTemplate): number {
  return session.exercises.reduce((sum, e) => sum + e.sets, 0)
}

/** Tous les exercices du programme, sans doublon (hip thrust apparaît dans 2 séances). */
export function uniqueExercises() {
  const seen = new Map<string, Exercise & { sessions: SessionId[] }>()
  for (const session of PROGRAM) {
    for (const ex of session.exercises) {
      const entry = seen.get(ex.id)
      if (entry) entry.sessions.push(session.id)
      else seen.set(ex.id, { ...ex, sessions: [session.id] })
    }
  }
  return [...seen.values()]
}

/** Exercices regroupés par zone du corps, dans l'ordre de ZONES. */
export function exercisesByZone() {
  const all = uniqueExercises()
  return ZONES.map((zone) => ({
    zone,
    emoji: ZONE_EMOJI[zone],
    exercises: all.filter((e) => EXERCISE_ZONE[e.id] === zone),
  })).filter((group) => group.exercises.length > 0)
}
