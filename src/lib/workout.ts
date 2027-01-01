import type { Exercise, SessionTemplate } from '../data/types'
import type { SetLog } from '../db/db'
import { snapWeight, stepWeight } from './weights'
import { startingWeight } from '../data/startingWeights'

export { WEIGHT_STEP_KG } from './weights'

/** Nombre de séries déjà faites pour chaque exercice. */
export function countSets(sets: SetLog[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const s of sets) counts.set(s.exerciseId, (counts.get(s.exerciseId) ?? 0) + 1)
  return counts
}

export function isExerciseDone(exercise: Exercise, counts: Map<string, number>): boolean {
  return (counts.get(exercise.id) ?? 0) >= exercise.sets
}

/** Le prochain exercice pas encore terminé, en partant de `fromId` (ordre du programme). */
export function nextIncompleteExercise(
  session: SessionTemplate,
  counts: Map<string, number>,
  fromId?: string,
): Exercise | undefined {
  const list = session.exercises
  const start = Math.max(
    0,
    list.findIndex((e) => e.id === fromId),
  )
  for (let i = 0; i < list.length; i++) {
    const ex = list[(start + i) % list.length]
    if (ex && !isExerciseDone(ex, counts)) return ex
  }
  return undefined
}

/**
 * Après une série : quel exercice ensuite, et faut-il récupérer ?
 * En superset, on enchaîne « a » puis « b » sans pause, et on récupère après « b ».
 */
export function nextAfterSet(
  session: SessionTemplate,
  counts: Map<string, number>,
  doneId: string,
): { next?: Exercise; rest: boolean } {
  const list = session.exercises
  const i = list.findIndex((e) => e.id === doneId)
  const done = list[i]
  if (done?.superset === 'a') {
    const partner = list[i + 1]
    if (partner && !isExerciseDone(partner, counts)) return { next: partner, rest: false }
  }
  if (done?.superset === 'b') {
    const partner = list[i - 1]
    if (partner && !isExerciseDone(partner, counts)) return { next: partner, rest: true }
  }
  return { next: nextIncompleteExercise(session, counts, doneId), rest: true }
}

/** Les séries de la dernière séance où l'exercice a été fait (hors séance en cours). */
export function lastPerformance(history: SetLog[], currentWorkoutId?: number): SetLog[] {
  const previous = history.filter((s) => s.workoutId !== currentWorkoutId)
  const last = previous.reduce<SetLog | undefined>(
    (acc, s) => (!acc || s.doneAt > acc.doneAt ? s : acc),
    undefined,
  )
  if (!last) return []
  return previous
    .filter((s) => s.workoutId === last.workoutId)
    .sort((a, b) => a.setIndex - b.setIndex)
}

/** Vrai si toutes les séries de la dernière fois ont atteint le haut de la fourchette. */
export function shouldIncrease(exercise: Exercise, last: SetLog[]): boolean {
  return last.length >= exercise.sets && last.every((s) => s.reps >= exercise.repsMax)
}

/** Valeurs proposées pour la prochaine série. */
export function suggestSet(
  exercise: Exercise,
  doneThisWorkout: SetLog[],
  last: SetLog[],
  savedWeight?: number,
  /** Poids qui existent vraiment sur la machine, s'ils sont notés. */
  available?: number[],
): { weightKg: number; reps: number } {
  const previousInWorkout = doneThisWorkout.at(-1)
  if (previousInWorkout) {
    return { weightKg: previousInWorkout.weightKg, reps: previousInWorkout.reps }
  }
  if (exercise.timed) {
    // Gainage : on propose toujours l'objectif, comme le compte à rebours.
    return { weightKg: 0, reps: exercise.repsMin }
  }
  // Une charge enregistrée à 0 veut dire « pas encore notée ».
  const lastWeight = last[0]?.weightKg ?? (savedWeight || startingWeight(exercise.id) || 0)
  const weightKg = shouldIncrease(exercise, last)
    ? stepWeight(snapWeight(lastWeight, available), 1, available)
    : snapWeight(lastWeight, available)
  return { weightKg, reps: exercise.repsMax }
}

/** Charge max par exercice. */
function maxByExercise(sets: SetLog[]): Map<string, number> {
  const max = new Map<string, number>()
  for (const s of sets) max.set(s.exerciseId, Math.max(max.get(s.exerciseId) ?? 0, s.weightKg))
  return max
}

/** Exercices où la charge de cette séance dépasse toutes les précédentes. */
export function findRecords(
  current: SetLog[],
  previous: SetLog[],
): { exerciseId: string; weightKg: number; gainKg: number }[] {
  const before = maxByExercise(previous)
  const now = maxByExercise(current)
  const records: { exerciseId: string; weightKg: number; gainKg: number }[] = []
  for (const [exerciseId, weightKg] of now) {
    const old = before.get(exerciseId)
    if (old !== undefined && weightKg > old) {
      records.push({ exerciseId, weightKg, gainKg: weightKg - old })
    }
  }
  return records.sort((a, b) => b.gainKg - a.gainKg)
}

export function formatKg(kg: number): string {
  return `${kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`
}

export function formatDuration(ms: number): string {
  const totalMin = Math.round(ms / 60000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function repsLabel(exercise: Exercise): string {
  const r =
    exercise.repsMin === exercise.repsMax
      ? `${exercise.repsMin}`
      : `${exercise.repsMin}–${exercise.repsMax}`
  return `${exercise.sets} × ${r}${exercise.timed ? ' s' : ''}${exercise.perSide ? ' par côté' : ''}`
}

/** « Répétitions / côté », « Secondes »… pour régler une série. */
export function repsLabelFor(exercise: Exercise) {
  const unit = exercise.timed ? 'Secondes' : 'Répétitions'
  return exercise.perSide ? `${unit} / côté` : unit
}

/** Résultat d'une série : « 40 kg × 10 », « 12 » (poids du corps) ou « 35 s » (gainage). */
export function formatSetResult(
  exercise: Exercise,
  set: { weightKg: number; reps: number },
): string {
  if (exercise.timed) return `${set.reps} s`
  if (exercise.bodyweight) return `${set.reps}`
  return `${formatKg(set.weightKg)} × ${set.reps}`
}
