import type { SetLog, Workout } from '../db/db'
import { allAlternatives, workoutSession } from '../data/alternatives'
import type { Exercise } from '../data/types'
import { startOfWeek } from './schedule'
import { formatKg, formatSetResult } from './workout'

export type HistoryEntry =
  | {
      kind: 'seance'
      id: number
      date: number
      workout: Workout
      sets: SetLog[]
    }
  | { kind: 'kore'; id: number; date: number }

/** Toutes les séances terminées et les cours Kore, du plus récent au plus ancien. */
export function buildHistory(
  workouts: Workout[],
  sets: SetLog[],
  kore: { id?: number; date: number }[],
): HistoryEntry[] {
  const setsByWorkout = new Map<number, SetLog[]>()
  for (const s of sets) {
    const list = setsByWorkout.get(s.workoutId) ?? []
    list.push(s)
    setsByWorkout.set(s.workoutId, list)
  }
  const entries: HistoryEntry[] = [
    ...workouts
      .filter((w) => w.endedAt && w.id !== undefined)
      .map((w) => ({
        kind: 'seance' as const,
        id: w.id as number,
        date: w.startedAt,
        workout: w,
        sets: setsByWorkout.get(w.id as number) ?? [],
      })),
    ...kore.map((k) => ({ kind: 'kore' as const, id: k.id ?? 0, date: k.date })),
  ]
  return entries.sort((a, b) => b.date - a.date)
}

/** Regroupe l'historique par semaine (du lundi), la plus récente d'abord. */
export function groupByWeek(
  entries: HistoryEntry[],
): { weekStart: number; entries: HistoryEntry[] }[] {
  const groups: { weekStart: number; entries: HistoryEntry[] }[] = []
  for (const e of entries) {
    const weekStart = startOfWeek(new Date(e.date)).getTime()
    const last = groups.at(-1)
    if (last && last.weekStart === weekStart) last.entries.push(e)
    else groups.push({ weekStart, entries: [e] })
  }
  return groups
}

/** Les séries d'une séance, rangées dans l'ordre des exercices du programme. */
export function setsByExercise(workout: Workout, sets: SetLog[]) {
  const session = workoutSession(workout)
  return session.exercises
    .map((exercise) => ({
      exercise,
      sets: sets
        .filter((s) => s.exerciseId === exercise.id)
        .sort((a, b) => a.setIndex - b.setIndex),
    }))
    .filter((g) => g.sets.length > 0)
}

/** Les séries d'exercices qui ne sont plus dans le programme. */
export function otherExercises(workout: Workout, sets: SetLog[]) {
  const known = new Set(workoutSession(workout).exercises.map((e) => e.id))
  const ids = [...new Set(sets.map((s) => s.exerciseId))].filter((id) => !known.has(id))
  const alternatives = allAlternatives()
  return ids.map((id) => ({
    exercise: alternatives.find((e) => e.id === id) ?? ({ id, name: id } as Exercise),
    sets: sets.filter((s) => s.exerciseId === id).sort((a, b) => a.setIndex - b.setIndex),
  }))
}

export function formatDay(t: number): string {
  const s = new Date(t).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function formatWeek(weekStart: number, now = Date.now()): string {
  const current = startOfWeek(new Date(now)).getTime()
  if (weekStart === current) return 'Cette semaine'
  if (weekStart === current - 7 * 24 * 3600 * 1000) return 'La semaine dernière'
  return `Semaine du ${new Date(weekStart).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
}

/** « 42,5 kg × 10, 10, 10, 9 » quand la charge ne change pas, sinon chaque série. */
export function summarizeSets(exercise: Exercise, sets: SetLog[]): string {
  const first = sets[0]
  if (!first) return ''
  if (!exercise.bodyweight && sets.every((s) => s.weightKg === first.weightKg)) {
    return `${formatKg(first.weightKg)} × ${sets.map((s) => s.reps).join(', ')}`
  }
  return sets.map((s) => formatSetResult(exercise, s)).join(' · ')
}
