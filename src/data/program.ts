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
  'rowing-un-bras': 'Dos',
  'rowing-penche': 'Dos',
  'developpe-epaules': 'Épaules',
  'elevations-laterales': 'Épaules',
  oiseau: 'Épaules',
  'developpe-couche': 'Poitrine',
  'developpe-incline': 'Poitrine',
  ecarte: 'Poitrine',
  'pompes-banc': 'Poitrine',
  'curl-biceps': 'Bras',
  'kickback-triceps': 'Bras',
  'extension-triceps': 'Bras',
  'hip-thrust': 'Fessiers',
  'leg-press-pieds-hauts': 'Fessiers',
  'kickback-fessier': 'Fessiers',
  abducteur: 'Fessiers',
  'hack-squat': 'Quadriceps',
  'leg-press': 'Quadriceps',
  'leg-extension': 'Quadriceps',
  'souleve-jambes-tendues': 'Ischios',
  'leg-curl': 'Ischios',
  'hip-adductor': 'Intérieur des cuisses',
  'crunch-machine': 'Abdos',
  planche: 'Abdos',
  'gainage-lateral': 'Abdos',
}

const CARDIO_HAUT: CardioBlock[] = [
  { machine: 'stepper', minutes: 15, label: 'Stepper (escaliers)' },
  { machine: 'tapis', minutes: 15, label: 'Tapis incliné' },
]

const GAINAGE: SessionTemplate['exercises'] = [
  {
    id: 'planche',
    name: 'Planche sur les avant-bras',
    sets: 3,
    repsMin: 30,
    repsMax: 45,
    restSec: 45,
    bodyweight: true,
    timed: true,
    tip: 'Coudes sous les épaules, corps bien aligné, fesses et abdos serrés. Respire normalement.',
  },
  {
    id: 'gainage-lateral',
    name: 'Gainage latéral',
    sets: 3,
    repsMin: 20,
    repsMax: 30,
    restSec: 45,
    perSide: true,
    bodyweight: true,
    timed: true,
    tip: 'Coude sous l’épaule, hanches hautes. Pose le genou du bas si c’est trop dur.',
  },
]

const CARDIO_JAMBES: CardioBlock[] = [{ machine: 'tapis', minutes: 30, label: 'Tapis incliné' }]

export const PROGRAM: SessionTemplate[] = [
  {
    id: 1,
    duration: '1h30',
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
        id: 'rowing-un-bras',
        name: 'Rowing un bras haltère',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
        perSide: true,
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
      { id: 'oiseau', name: 'Oiseau haltères', sets: 3, repsMin: 15, repsMax: 15, restSec: 60 },
      {
        id: 'curl-biceps',
        name: 'Curl biceps haltères',
        sets: 2,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
        light: true,
      },
      {
        id: 'kickback-triceps',
        name: 'Kickback triceps haltères',
        sets: 2,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
        light: true,
      },
      ...GAINAGE,
    ],
  },
  {
    id: 2,
    duration: '1h25',
    title: 'Jambes : quadriceps',
    shortTitle: 'Quadriceps',
    emoji: '🦵',
    cardio: CARDIO_JAMBES,
    exercises: [
      {
        id: 'hack-squat',
        name: 'Hack squat',
        sets: 4,
        repsMin: 8,
        repsMax: 10,
        restSec: 120,
        tip: 'Dos collé au dossier, pieds au milieu de la plateforme. Descends en 2–3 s, pousse dans les talons.',
      },
      { id: 'leg-press', name: 'Leg press', sets: 3, repsMin: 10, repsMax: 12, restSec: 90 },
      { id: 'hip-thrust', name: 'Hip thrust', sets: 3, repsMin: 10, repsMax: 12, restSec: 90 },
      {
        id: 'souleve-jambes-tendues',
        name: 'Soulevé de terre jambes tendues',
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restSec: 90,
      },
      {
        id: 'leg-extension',
        name: 'Leg extension',
        sets: 3,
        repsMin: 12,
        repsMax: 15,
        restSec: 60,
      },
      { id: 'hip-adductor', name: 'Hip adductor', sets: 3, repsMin: 15, repsMax: 15, restSec: 60 },
    ],
  },
  {
    id: 3,
    duration: '1h25',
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
        sets: 3,
        repsMin: 12,
        repsMax: 15,
        restSec: 60,
      },
      {
        id: 'pompes-banc',
        name: 'Pompes mains sur un banc',
        sets: 2,
        repsMin: 8,
        repsMax: 12,
        restSec: 60,
        bodyweight: true,
      },
      {
        id: 'extension-triceps',
        name: 'Extension triceps allongée aux haltères',
        sets: 2,
        repsMin: 15,
        repsMax: 15,
        restSec: 60,
        light: true,
      },
      ...GAINAGE,
    ],
  },
  {
    id: 4,
    duration: '1h25',
    title: 'Jambes : fessiers & ischios',
    shortTitle: 'Fessiers & ischios',
    emoji: '🍑',
    cardio: CARDIO_JAMBES,
    exercises: [
      { id: 'hip-thrust', name: 'Hip thrust', sets: 4, repsMin: 8, repsMax: 10, restSec: 120 },
      { id: 'leg-curl', name: 'Leg curl', sets: 4, repsMin: 10, repsMax: 12, restSec: 90 },
      {
        id: 'leg-press-pieds-hauts',
        name: 'Leg press pieds hauts',
        sets: 3,
        repsMin: 12,
        repsMax: 12,
        restSec: 90,
      },
      {
        id: 'kickback-fessier',
        name: 'Kickback fessier à la poulie',
        sets: 3,
        repsMin: 12,
        repsMax: 12,
        restSec: 90,
        perSide: true,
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
        id: 'crunch-machine',
        name: 'Crunch machine',
        sets: 3,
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
