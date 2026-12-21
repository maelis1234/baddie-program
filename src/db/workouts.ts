import { db, type SetLog, type Workout } from './db'
import type { SessionId } from '../data/types'
import { getSession } from '../data/program'
import { countSets, nextIncompleteExercise } from '../lib/workout'

/** La séance commencée et pas encore terminée, s'il y en a une. */
export async function getActiveWorkout(): Promise<Workout | undefined> {
  return db.workouts.filter((w) => !w.endedAt).last()
}

export async function startWorkout(sessionId: SessionId, isTest: boolean): Promise<number> {
  const active = await getActiveWorkout()
  if (active?.id !== undefined) return active.id
  const id = await db.workouts.add({
    sessionId,
    isTest,
    startedAt: Date.now(),
    phase: 'warmup',
    currentExerciseId: getSession(sessionId).exercises[0]?.id,
  })
  return id as number
}

export async function updateWorkout(id: number, changes: Partial<Workout>) {
  await db.workouts.update(id, changes)
}

/** Enregistre une série, puis lance le repos ou passe à l'exercice / l'étape suivante. */
export async function logSet(
  workout: Workout,
  set: Omit<SetLog, 'id' | 'workoutId' | 'setIndex' | 'doneAt'>,
  restSec: number,
) {
  const workoutId = workout.id as number
  await db.transaction('rw', db.workouts, db.sets, db.machineSettings, async () => {
    const saved = await db.machineSettings.get(set.exerciseId)
    await db.machineSettings.put({
      exerciseId: set.exerciseId,
      settings: saved?.settings ?? '',
      note: saved?.note,
      currentWeightKg: set.weightKg,
      updatedAt: Date.now(),
    })
    const done = await db.sets.where('workoutId').equals(workoutId).toArray()
    const setIndex = done.filter((s) => s.exerciseId === set.exerciseId).length
    const now = Date.now()
    await db.sets.add({ ...set, workoutId, setIndex, doneAt: now })

    const counts = progressCounts(workout, [...done, { ...set, workoutId, setIndex, doneAt: now }])
    const session = getSession(workout.sessionId)
    const next = nextIncompleteExercise(session, counts, set.exerciseId)
    if (!next) {
      await db.workouts.update(workoutId, { phase: 'cardio', restUntil: undefined })
      return
    }
    await db.workouts.update(workoutId, {
      currentExerciseId: next.id,
      restUntil: now + restSec * 1000,
    })
  })
}

export async function deleteSet(id: number) {
  await db.sets.delete(id)
}

export async function finishWorkout(id: number, cardioMinutes: number) {
  await db.workouts.update(id, {
    phase: 'done',
    endedAt: Date.now(),
    restUntil: undefined,
    cardioMinutes,
  })
}

/** Abandonne la séance en cours et supprime ses séries. */
export async function cancelWorkout(id: number) {
  await db.transaction('rw', db.workouts, db.sets, async () => {
    await db.sets.where('workoutId').equals(id).delete()
    await db.workouts.delete(id)
  })
}

/** Nombre de séries « comptées » : en semaine test, un exercice gardé est terminé. */
export function progressCounts(workout: Workout, sets: SetLog[]): Map<string, number> {
  if (!workout.isTest) return countSets(sets)
  const session = getSession(workout.sessionId)
  return new Map(
    session.exercises.map((e) => [e.id, workout.testKept?.includes(e.id) ? e.sets : 0]),
  )
}

/** Semaine test : enregistre l'essai et attend la décision. */
export async function logTestSet(
  workout: Workout,
  set: Omit<SetLog, 'id' | 'workoutId' | 'setIndex' | 'doneAt'>,
) {
  const workoutId = workout.id as number
  await db.transaction('rw', db.workouts, db.sets, async () => {
    const done = await db.sets.where('workoutId').equals(workoutId).toArray()
    const setIndex = done.filter((s) => s.exerciseId === set.exerciseId).length
    const id = await db.sets.add({ ...set, workoutId, setIndex, doneAt: Date.now() })
    await db.workouts.update(workoutId, { pendingTestSetId: id as number })
  })
}

/** Semaine test : garde la charge (exercice suivant) ou relance un essai après le repos. */
export async function decideTestSet(workout: Workout, set: SetLog, keep: boolean, restSec: number) {
  const workoutId = workout.id as number
  await db.transaction('rw', db.workouts, db.sets, db.machineSettings, async () => {
    const restUntil = Date.now() + restSec * 1000
    if (!keep) {
      await db.workouts.update(workoutId, { pendingTestSetId: undefined, restUntil })
      return
    }
    const saved = await db.machineSettings.get(set.exerciseId)
    await db.machineSettings.put({
      exerciseId: set.exerciseId,
      settings: saved?.settings ?? '',
      note: saved?.note,
      currentWeightKg: set.weightKg,
      updatedAt: Date.now(),
    })
    const testKept = [...(workout.testKept ?? []), set.exerciseId]
    const updated = { ...workout, testKept }
    const sets = await db.sets.where('workoutId').equals(workoutId).toArray()
    const next = nextIncompleteExercise(
      getSession(workout.sessionId),
      progressCounts(updated, sets),
      set.exerciseId,
    )
    await db.workouts.update(
      workoutId,
      next
        ? { testKept, pendingTestSetId: undefined, currentExerciseId: next.id, restUntil }
        : { testKept, pendingTestSetId: undefined, phase: 'cardio', restUntil: undefined },
    )
  })
}

export function cardioElapsed(workout: Workout, now = Date.now()): number {
  const running = workout.cardioResumedAt ? now - workout.cardioResumedAt : 0
  return (workout.cardioElapsedMs ?? 0) + running
}

export async function toggleCardio(workout: Workout) {
  const now = Date.now()
  await db.workouts.update(
    workout.id as number,
    workout.cardioResumedAt
      ? { cardioElapsedMs: cardioElapsed(workout, now), cardioResumedAt: undefined }
      : { cardioResumedAt: now },
  )
}

/** Enregistre les réglages machine d'un exercice (texte libre, charge, note). */
export async function saveMachineSetting(
  exerciseId: string,
  values: { settings: string; currentWeightKg?: number; note?: string },
) {
  await db.machineSettings.put({
    exerciseId,
    settings: values.settings.trim(),
    currentWeightKg: values.currentWeightKg,
    note: values.note?.trim() || undefined,
    updatedAt: Date.now(),
  })
}
