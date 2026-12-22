import type { Exercise, Zone } from '../data/types'
import { snapWeight } from './weights'

export interface WarmupSet {
  reps: number
  /** Absent si on ne connaît pas encore la charge de travail. */
  weightKg?: number
}

/**
 * Les exercices qui méritent un échauffement : le premier exercice chargé
 * de chaque zone dans la séance, s'il se fait lourd (12 répétitions max).
 * Les suivants profitent de cet échauffement.
 */
export function needsWarmup(
  exercises: Exercise[],
  exerciseId: string,
  zoneOf: (id: string) => Zone | undefined,
): boolean {
  const exercise = exercises.find((e) => e.id === exerciseId)
  if (!exercise || exercise.bodyweight || exercise.timed || exercise.light) return false
  if (exercise.repsMax > 12) return false
  const zone = zoneOf(exercise.id)
  const first = exercises.find((e) => !e.bodyweight && !e.timed && zoneOf(e.id) === zone)
  return first?.id === exercise.id
}

/** 8 répétitions à 50 % puis 3 à 75 % de la charge de travail. */
export function warmupSets(workingKg: number, available?: number[]): WarmupSet[] {
  if (!(workingKg > 0)) return [{ reps: 8 }, { reps: 3 }]
  const at = (ratio: number) => snapWeight(Math.max(1, Math.round(workingKg * ratio)), available)
  const first = at(0.5)
  // Machine déjà au plus léger : pas d'échauffement possible plus bas.
  if (first >= workingKg) return []
  const sets: WarmupSet[] = [{ reps: 8, weightKg: first }]
  const second = at(0.75)
  if (second > first && second < workingKg) {
    sets.push({ reps: 3, weightKg: second })
  }
  return sets
}

export function warmupKey(exerciseId: string, index: number) {
  return `${exerciseId}:${index}`
}
