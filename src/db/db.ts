import Dexie, { type EntityTable } from 'dexie'
import type { CardioMachine, SessionId } from '../data/types'

export interface Workout {
  id?: number
  sessionId: SessionId
  startedAt: number
  endedAt?: number
  /** Démarrage du chrono d'échauffement (lancé à la main). */
  warmupStartedAt?: number
  /** Étape en cours, pour reprendre la séance si l'appli est fermée. */
  phase?: WorkoutPhase
  /** Exercice affiché (identifiant). */
  currentExerciseId?: string
  /** Fin de la récup en cours (timestamp), si une récup est lancée. */
  restUntil?: number
  /** Minutes de cardio réalisées. */
  cardioMinutes?: number
  /** Machines utilisées, dans l'ordre, avec leurs réglages. */
  cardio?: CardioPart[]
  /** Exercices remplacés pendant la séance : identifiant du programme → remplaçant. */
  swaps?: Record<string, string>
  /** Séance de la semaine légère : la moitié des séries. */
  light?: boolean
  /** Séries d'échauffement cochées : « exerciceId:numéro ». */
  warmupDone?: string[]
  /** Effort ressenti sur la séance, de 1 (très facile) à 5 (très dur). */
  effort?: number
  /** Chrono cardio : temps déjà écoulé et heure de reprise (si en marche). */
  cardioElapsedMs?: number
  cardioResumedAt?: number
}

/** Un passage sur une machine de cardio. */
export interface CardioPart {
  machine: CardioMachine
  /** Temps de cardio déjà fait en arrivant sur la machine. */
  fromMs: number
  /** Réglages notés : pente, vitesse, niveau… selon la machine. */
  values: Record<string, number>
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
}

export interface MachineSetting {
  exerciseId: string
  settings: string
  currentWeightKg?: number
  note?: string
  /** Poids qui existent vraiment sur la machine (stack ou haltères), du plus léger au plus lourd. */
  availableWeights?: number[]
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

/** Photo prise par l'utilisatrice pour reconnaître sa machine. */
export interface MachinePhoto {
  exerciseId: string
  /** Image réduite, en data URL JPEG : position de départ. */
  dataUrl: string
  /** Position d'arrivée, si elle a été ajoutée. */
  endDataUrl?: string
  updatedAt: number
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
  photos!: EntityTable<MachinePhoto, 'exerciseId'>

  constructor(name = 'baddie-program') {
    super(name)
    this.version(1).stores({
      workouts: '++id, sessionId, startedAt, endedAt',
      sets: '++id, workoutId, exerciseId, [exerciseId+doneAt]',
      machineSettings: 'exerciseId',
      measurements: '++id, date',
      kore: '++id, date',
    })
    this.version(2).stores({ photos: 'exerciseId' })
    // Décembre 2026 : la séance « haut du corps » passe de 1 à 2, le « bas du corps » de 2 à 1.
    this.version(3)
      .stores({})
      .upgrade((tx) =>
        tx
          .table<Workout>('workouts')
          .toCollection()
          .modify((w) => {
            w.sessionId = swapHautBas(w.sessionId)
          }),
      )
  }
}

/** Ancien numéro de séance → nouveau : 1 et 2 échangent leur place. */
export function swapHautBas(id: SessionId): SessionId {
  return id === 1 ? 2 : id === 2 ? 1 : id
}

export const db = new BaddieDB()

export const TABLE_NAMES = [
  'workouts',
  'sets',
  'machineSettings',
  'measurements',
  'kore',
  'photos',
] as const
/** Tables apparues après les premières sauvegardes : absentes des anciens fichiers. */
export const OPTIONAL_TABLES: readonly TableName[] = ['photos']
export type TableName = (typeof TABLE_NAMES)[number]
