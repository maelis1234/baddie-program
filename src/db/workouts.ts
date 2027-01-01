import { db, type MachineSetting, type Measurement, type SetLog, type Workout } from './db'
import type { SessionId } from '../data/types'
import { getSession } from '../data/program'
import { workoutSession } from '../data/alternatives'
import { countSets, nextAfterSet } from '../lib/workout'
import { isLightWeek, programWeek } from '../lib/schedule'

/** La séance commencée et pas encore terminée, s'il y en a une. */
export async function getActiveWorkout(): Promise<Workout | undefined> {
  return db.workouts.filter((w) => !w.endedAt).last()
}

export async function startWorkout(sessionId: SessionId): Promise<number> {
  const active = await getActiveWorkout()
  if (active?.id !== undefined) return active.id
  const first = await db.workouts.orderBy('startedAt').first()
  const light = isLightWeek(programWeek(first?.startedAt))
  const id = await db.workouts.add({
    sessionId,
    startedAt: Date.now(),
    ...(light ? { light: true } : {}),
    // Séance cardio seule : pas d'échauffement à part, on démarre directement le cardio.
    phase: getSession(sessionId).exercises.length ? 'warmup' : 'cardio',
    currentExerciseId: getSession(sessionId).exercises[0]?.id,
  })
  return id as number
}

export async function updateWorkout(id: number, changes: Partial<Workout>) {
  await db.workouts.update(id, changes)
}

/** Enregistre une série, puis lance la récup ou passe à l'exercice / l'étape suivante. */
export async function logSet(
  workout: Workout,
  set: Omit<SetLog, 'id' | 'workoutId' | 'setIndex' | 'doneAt'>,
  restSec: number,
) {
  const workoutId = workout.id as number
  await db.transaction('rw', db.workouts, db.sets, db.machineSettings, async () => {
    const saved = await db.machineSettings.get(set.exerciseId)
    await db.machineSettings.put({
      ...saved,
      exerciseId: set.exerciseId,
      settings: saved?.settings ?? '',
      currentWeightKg: set.weightKg,
      updatedAt: Date.now(),
    })
    const done = await db.sets.where('workoutId').equals(workoutId).toArray()
    const setIndex = done.filter((s) => s.exerciseId === set.exerciseId).length
    const now = Date.now()
    await db.sets.add({ ...set, workoutId, setIndex, doneAt: now })

    const counts = countSets([...done, { ...set, workoutId, setIndex, doneAt: now }])
    const session = workoutSession(workout)
    const { next, rest } = nextAfterSet(session, counts, set.exerciseId)
    if (!next) {
      await db.workouts.update(workoutId, { phase: 'cardio', restUntil: undefined })
      return
    }
    await db.workouts.update(workoutId, {
      currentExerciseId: next.id,
      restUntil: rest ? now + restSec * 1000 : undefined,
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

/** Modifie une partie des réglages d'une machine, sans toucher au reste. */
export async function patchMachineSetting(
  exerciseId: string,
  changes: Partial<Omit<MachineSetting, 'exerciseId' | 'updatedAt'>>,
) {
  await db.transaction('rw', db.machineSettings, async () => {
    const saved = await db.machineSettings.get(exerciseId)
    await db.machineSettings.put({
      settings: '',
      ...saved,
      ...changes,
      exerciseId,
      updatedAt: Date.now(),
    })
  })
}

/** Enregistre les réglages machine d'un exercice (texte libre, charge, note). */
export async function saveMachineSetting(
  exerciseId: string,
  values: {
    settings: string
    currentWeightKg?: number
    note?: string
    availableWeights?: number[]
  },
) {
  await db.machineSettings.put({
    exerciseId,
    settings: values.settings.trim(),
    currentWeightKg: values.currentWeightKg,
    note: values.note?.trim() || undefined,
    availableWeights: values.availableWeights?.length ? values.availableWeights : undefined,
    updatedAt: Date.now(),
  })
}

export async function addMeasurement(m: Omit<Measurement, 'id'>) {
  await db.measurements.add(m)
}

export async function deleteMeasurement(id: number) {
  await db.measurements.delete(id)
}

/** Annule la dernière série de la séance : on revient sur son exercice, sans récup. */
export async function undoLastSet(workout: Workout) {
  const workoutId = workout.id as number
  await db.transaction('rw', db.workouts, db.sets, async () => {
    const sets = await db.sets.where('workoutId').equals(workoutId).sortBy('doneAt')
    const last = sets.at(-1)
    if (!last) return
    await db.sets.delete(last.id as number)
    await db.workouts.update(workoutId, {
      currentExerciseId: last.exerciseId,
      restUntil: undefined,
      phase: 'exercises',
    })
  })
}

/** Corrige une série déjà faite. */
export async function updateSet(id: number, changes: { weightKg: number; reps: number }) {
  await db.sets.update(id, changes)
}

/** Supprime une série et renumérote celles du même exercice. */
export async function removeSet(set: SetLog) {
  await db.transaction('rw', db.sets, async () => {
    await db.sets.delete(set.id as number)
    const rest = await db.sets.where('workoutId').equals(set.workoutId).toArray()
    const same = rest
      .filter((s) => s.exerciseId === set.exerciseId)
      .sort((a, b) => a.setIndex - b.setIndex)
    await Promise.all(same.map((s, i) => db.sets.update(s.id as number, { setIndex: i })))
  })
}

/** Remplace un exercice de la séance (ou revient à l'original avec altId undefined). */
export async function swapExercise(
  workout: Workout,
  originalId: string,
  altId: string | undefined,
) {
  const swaps = { ...(workout.swaps ?? {}) }
  if (altId) swaps[originalId] = altId
  else delete swaps[originalId]
  await db.workouts.update(workout.id as number, {
    swaps,
    currentExerciseId: altId ?? originalId,
  })
}

/** Note d'effort de la séance (1 à 5). Toucher la même note l'enlève. */
export async function saveWorkoutEffort(id: number, effort: number | undefined) {
  await db.workouts.update(id, { effort })
}

/** Remplace la photo d'exemple par celle de sa machine. */
export async function saveMachinePhoto(
  exerciseId: string,
  dataUrl: string,
  position: 'start' | 'end' = 'start',
) {
  await db.transaction('rw', db.photos, async () => {
    const saved = await db.photos.get(exerciseId)
    // Sans photo de départ, la première ajoutée en tient lieu.
    const photo =
      position === 'end' && saved ? { ...saved, endDataUrl: dataUrl } : { ...saved, dataUrl }
    await db.photos.put({ ...photo, exerciseId, updatedAt: Date.now() })
  })
}

/** Revient à la photo d'exemple. */
export async function deleteMachinePhoto(exerciseId: string) {
  await db.photos.delete(exerciseId)
}

/** Corrige l'exercice d'une séance passée : ses séries gardent leurs charges et répétitions. */
export async function changeExercise(
  workoutId: number,
  fromId: string,
  toId: string,
  /** Exercice du programme dont il prend la place. */
  slotId: string,
) {
  await db.transaction('rw', db.workouts, db.sets, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) return
    const swaps = { ...(workout.swaps ?? {}) }
    if (toId === slotId) delete swaps[slotId]
    else swaps[slotId] = toId
    await db.workouts.update(workoutId, { swaps })
    await db.sets
      .where('workoutId')
      .equals(workoutId)
      .filter((s) => s.exerciseId === fromId)
      .modify({ exerciseId: toId })
  })
}
