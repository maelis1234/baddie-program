import type { SessionTemplate } from './types'

export type Muscle =
  | 'epaules'
  | 'pectoraux'
  | 'biceps'
  | 'triceps'
  | 'abdos'
  | 'obliques'
  | 'dorsaux'
  | 'haut-du-dos'
  | 'lombaires'
  | 'fessiers'
  | 'quadriceps'
  | 'ischios'
  | 'adducteurs'
  | 'mollets'

export const MUSCLE_LABEL: Record<Muscle, string> = {
  epaules: 'Épaules',
  pectoraux: 'Pectoraux',
  biceps: 'Biceps',
  triceps: 'Triceps',
  abdos: 'Abdos',
  obliques: 'Obliques',
  dorsaux: 'Dorsaux',
  'haut-du-dos': 'Haut du dos',
  lombaires: 'Lombaires',
  fessiers: 'Fessiers',
  quadriceps: 'Quadriceps',
  ischios: 'Ischios',
  adducteurs: 'Adducteurs',
  mollets: 'Mollets',
}

interface Targets {
  /** Muscles qui font le gros du travail. */
  primary: Muscle[]
  /** Muscles qui aident. */
  secondary?: Muscle[]
}

/** Muscles travaillés par chaque exercice (programme et remplaçants). */
export const EXERCISE_MUSCLES: Record<string, Targets> = {
  // Dos
  'tirage-vertical': { primary: ['dorsaux'], secondary: ['biceps', 'haut-du-dos'] },
  'rowing-un-bras': { primary: ['dorsaux', 'haut-du-dos'], secondary: ['biceps', 'epaules'] },
  'rowing-penche': { primary: ['haut-du-dos', 'dorsaux'], secondary: ['lombaires', 'biceps'] },
  'rowing-assis-poulie': { primary: ['dorsaux', 'haut-du-dos'], secondary: ['biceps'] },
  'tirage-vertical-serre': { primary: ['dorsaux'], secondary: ['biceps'] },
  'rowing-machine': { primary: ['haut-du-dos', 'dorsaux'], secondary: ['biceps'] },
  // Épaules
  'developpe-epaules': { primary: ['epaules'], secondary: ['triceps'] },
  'developpe-epaules-machine': { primary: ['epaules'], secondary: ['triceps'] },
  'elevations-laterales': { primary: ['epaules'] },
  'elevations-laterales-poulie': { primary: ['epaules'] },
  oiseau: { primary: ['epaules', 'haut-du-dos'] },
  'oiseau-machine': { primary: ['epaules', 'haut-du-dos'] },
  // Poitrine
  'developpe-couche': { primary: ['pectoraux'], secondary: ['triceps', 'epaules'] },
  'developpe-incline': { primary: ['pectoraux'], secondary: ['epaules', 'triceps'] },
  'chest-press-machine': { primary: ['pectoraux'], secondary: ['triceps', 'epaules'] },
  ecarte: { primary: ['pectoraux'], secondary: ['epaules'] },
  'pec-deck': { primary: ['pectoraux'] },
  'pompes-banc': { primary: ['pectoraux'], secondary: ['triceps', 'epaules', 'abdos'] },
  'pompes-mur': { primary: ['pectoraux'], secondary: ['triceps'] },
  // Bras
  'curl-biceps': { primary: ['biceps'] },
  'curl-poulie': { primary: ['biceps'] },
  'kickback-triceps': { primary: ['triceps'] },
  'extension-triceps': { primary: ['triceps'] },
  'extension-triceps-poulie': { primary: ['triceps'] },
  // Fessiers
  'hip-thrust': { primary: ['fessiers'], secondary: ['ischios'] },
  'hip-thrust-smith': { primary: ['fessiers'], secondary: ['ischios'] },
  'pont-fessier-machine': { primary: ['fessiers'], secondary: ['ischios'] },
  'leg-press-pieds-hauts': { primary: ['fessiers', 'ischios'], secondary: ['quadriceps'] },
  'kickback-fessier': { primary: ['fessiers'] },
  'kickback-machine': { primary: ['fessiers'] },
  abducteur: { primary: ['fessiers'] },
  'abduction-poulie': { primary: ['fessiers'] },
  'squat-sumo-haltere': { primary: ['fessiers', 'adducteurs'], secondary: ['quadriceps'] },
  // Quadriceps
  'hack-squat': { primary: ['quadriceps'], secondary: ['fessiers', 'adducteurs'] },
  'squat-smith': { primary: ['quadriceps'], secondary: ['fessiers'] },
  'squat-goblet': { primary: ['quadriceps', 'fessiers'], secondary: ['adducteurs', 'abdos'] },
  'leg-press': { primary: ['quadriceps'], secondary: ['fessiers'] },
  'leg-press-pieds-bas': { primary: ['quadriceps'], secondary: ['fessiers'] },
  'leg-extension': { primary: ['quadriceps'] },
  // Ischios
  'souleve-jambes-tendues': { primary: ['ischios'], secondary: ['fessiers', 'lombaires'] },
  'souleve-roumain-barre': { primary: ['ischios'], secondary: ['fessiers', 'lombaires'] },
  'leg-curl': { primary: ['ischios'], secondary: ['mollets'] },
  'leg-curl-allonge': { primary: ['ischios'], secondary: ['mollets'] },
  // Intérieur des cuisses
  'hip-adductor': { primary: ['adducteurs'] },
  'adduction-poulie': { primary: ['adducteurs'] },
  // Abdos
  'crunch-machine': { primary: ['abdos'] },
  'crunch-poulie': { primary: ['abdos'], secondary: ['obliques'] },
  planche: { primary: ['abdos'], secondary: ['obliques', 'epaules'] },
  'dead-bug': { primary: ['abdos'] },
  'gainage-lateral': { primary: ['obliques'], secondary: ['abdos'] },
  'gainage-lateral-genou': { primary: ['obliques'], secondary: ['abdos'] },
}

export function musclesOf(exerciseId: string): Required<Targets> {
  const t = EXERCISE_MUSCLES[exerciseId]
  return { primary: t?.primary ?? [], secondary: t?.secondary ?? [] }
}

/** Intensité de 0 à 1 pour chaque muscle. */
export type MuscleMap = Partial<Record<Muscle, number>>

export interface MuscleLoad {
  muscle: Muscle
  /** 1 pour le muscle le plus travaillé de la séance. */
  intensity: number
}

/**
 * Ce que la séance fait travailler : chaque série compte 1 pour les muscles
 * principaux et ½ pour ceux qui aident. « main » rassemble ceux qui reçoivent
 * au moins la moitié du muscle le plus travaillé, « extra » le reste.
 */
export function sessionMuscles(session: Pick<SessionTemplate, 'exercises'>): {
  main: MuscleLoad[]
  extra: MuscleLoad[]
  map: MuscleMap
} {
  const score = new Map<Muscle, number>()
  const add = (m: Muscle, n: number) => score.set(m, (score.get(m) ?? 0) + n)
  for (const ex of session.exercises) {
    const { primary, secondary } = musclesOf(ex.id)
    for (const m of primary) add(m, ex.sets)
    for (const m of secondary) add(m, ex.sets / 2)
  }
  const max = Math.max(0, ...score.values())
  const loads = [...score.entries()]
    .map(([muscle, s]) => ({ muscle, intensity: max ? s / max : 0 }))
    .sort((a, b) => b.intensity - a.intensity)
  return {
    main: loads.filter((l) => l.intensity >= 0.5),
    extra: loads.filter((l) => l.intensity < 0.5),
    map: Object.fromEntries(loads.map((l) => [l.muscle, l.intensity])),
  }
}

/** Pour un seul exercice : muscles principaux à fond, ceux qui aident à moitié. */
export function exerciseMuscleMap(exerciseId: string): MuscleMap {
  const { primary, secondary } = musclesOf(exerciseId)
  return {
    ...Object.fromEntries(secondary.map((m) => [m, 0.45])),
    ...Object.fromEntries(primary.map((m) => [m, 1])),
  }
}
