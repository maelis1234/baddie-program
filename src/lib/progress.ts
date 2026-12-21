import type { SetLog } from '../db/db'
import type { Exercise } from '../data/types'

/** Ce qu'on suit pour un exercice : la charge, ou les répétitions / secondes au poids du corps. */
export function measureOf(exercise: Exercise, set: SetLog): number {
  return exercise.bodyweight ? set.reps : set.weightKg
}

export function unitOf(exercise: Exercise): string {
  if (exercise.timed) return 's'
  return exercise.bodyweight ? 'rép.' : 'kg'
}

/** Meilleure série de chaque séance pour un exercice, dans l'ordre des dates. */
export function bestPerWorkout(
  exercise: Exercise,
  sets: SetLog[],
): { workoutId: number; date: number; value: number }[] {
  const byWorkout = new Map<number, { date: number; value: number }>()
  for (const s of sets) {
    if (s.exerciseId !== exercise.id) continue
    const value = measureOf(exercise, s)
    const cur = byWorkout.get(s.workoutId)
    if (!cur) byWorkout.set(s.workoutId, { date: s.doneAt, value })
    else
      byWorkout.set(s.workoutId, {
        date: Math.min(cur.date, s.doneAt),
        value: Math.max(cur.value, value),
      })
  }
  return [...byWorkout.entries()]
    .map(([workoutId, v]) => ({ workoutId, ...v }))
    .sort((a, b) => a.date - b.date)
}

export interface RecordEvent {
  exerciseId: string
  date: number
  value: number
  gain: number
}

/**
 * Records battus : chaque fois qu'une séance dépasse le meilleur résultat précédent.
 * La toute première séance d'un exercice n'est pas un record (rien à battre).
 */
export function recordEvents(exercises: Exercise[], sets: SetLog[]): RecordEvent[] {
  const events: RecordEvent[] = []
  for (const ex of exercises) {
    let best: number | undefined
    for (const p of bestPerWorkout(ex, sets)) {
      if (best !== undefined && p.value > best) {
        events.push({ exerciseId: ex.id, date: p.date, value: p.value, gain: p.value - best })
      }
      best = best === undefined ? p.value : Math.max(best, p.value)
    }
  }
  return events.sort((a, b) => b.date - a.date)
}

/** Le dernier record de chaque exercice, du plus récent au plus ancien. */
export function latestRecords(exercises: Exercise[], sets: SetLog[], limit = 5): RecordEvent[] {
  const seen = new Set<string>()
  return recordEvents(exercises, sets)
    .filter((e) => (seen.has(e.exerciseId) ? false : (seen.add(e.exerciseId), true)))
    .slice(0, limit)
}

/** Progression totale d'un exercice depuis sa première séance. */
export function totalGain(
  exercise: Exercise,
  sets: SetLog[],
): { first: number; best: number; gain: number } | undefined {
  const points = bestPerWorkout(exercise, sets)
  const first = points[0]
  if (!first) return undefined
  const best = Math.max(...points.map((p) => p.value))
  return { first: first.value, best, gain: best - first.value }
}

export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`
}
