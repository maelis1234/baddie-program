import Dexie, { type EntityTable } from 'dexie'
import type { SessionId } from '../data/types'

export interface Workout {
  id?: number
  sessionId: SessionId
  startedAt: number
  endedAt?: number
  /** Séance de la semaine test (recherche des charges de départ). */
  isTest?: boolean
  /** Démarrage du chrono d'échauffement (lancé à la main). */
  warmupStartedAt?: number
  /** Étape en cours, pour reprendre la séance si l'appli est fermée. */
  phase?: WorkoutPhase
  /** Exercice affiché (identifiant). */
  currentExerciseId?: string
  /** Fin du repos en cours (timestamp), si un repos est lancé. */
  restUntil?: number
  /** Minutes de cardio réalisées. */
  cardioMinutes?: number
  /** Chrono cardio : temps déjà écoulé et heure de reprise (si en marche). */
  cardioElapsedMs?: number
  cardioResumedAt?: number
  /** Semaine test : exercices dont la charge de départ est trouvée. */
  testKept?: string[]
  /** Semaine test : série qui attend la décision « garder » ou « autre essai ». */
  pendingTestSetId?: number
}

export type WorkoutPhase = 'warmup' | 'exercises' | 'cardio' | 'done'

export interface SetLog {
  id?: number
  workoutId: number
  exerciseId: string
  setIndex: number
  weightKg: number
  reps: number
  doneAt: number
  /** Semaine test : répétitions qu'il restait en réserve (0, 2 ou 3+). */
  reserve?: number
}

export interface MachineSetting {
  exerciseId: string
  settings: string
  currentWeightKg?: number
  note?: string
  updatedAt: number
}

export interface Measurement {
  id?: number
  date: number
  waistCm?: number
  hipsCm?: number
  thighCm?: number
  armCm?: number
  chestCm?: number
  weightKg?: number
  note?: string
}

export interface KoreClass {
  id?: number
  date: number
}

export class BaddieDB extends Dexie {
  workouts!: EntityTable<Workout, 'id'>
  sets!: EntityTable<SetLog, 'id'>
  machineSettings!: EntityTable<MachineSetting, 'exerciseId'>
  measurements!: EntityTable<Measurement, 'id'>
  kore!: EntityTable<KoreClass, 'id'>

  constructor(name = 'baddie-program') {
    super(name)
    this.version(1).stores({
      workouts: '++id, sessionId, startedAt, endedAt',
      sets: '++id, workoutId, exerciseId, [exerciseId+doneAt]',
      machineSettings: 'exerciseId',
      measurements: '++id, date',
      kore: '++id, date',
    })
  }
}

export const db = new BaddieDB()

export const TABLE_NAMES = ['workouts', 'sets', 'machineSettings', 'measurements', 'kore'] as const
export type TableName = (typeof TABLE_NAMES)[number]
