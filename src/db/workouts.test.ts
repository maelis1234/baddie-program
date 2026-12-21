import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import {
  cancelWorkout,
  finishWorkout,
  getActiveWorkout,
  logSet,
  saveMachineSetting,
  startWorkout,
} from './workouts'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('séance en cours', () => {
  it('démarre une séance et la retrouve après fermeture', async () => {
    const id = await startWorkout(1, false)
    expect(await startWorkout(2, false)).toBe(id)
    const active = await getActiveWorkout()
    expect(active).toMatchObject({
      sessionId: 1,
      phase: 'warmup',
      currentExerciseId: 'tirage-vertical',
    })
  })

  it('enregistre une série, lance le repos et retient la charge', async () => {
    const id = await startWorkout(1, false)
    const w = (await getActiveWorkout())!
    await logSet(w, { exerciseId: 'tirage-vertical', weightKg: 25, reps: 10 }, 90)
    const after = (await getActiveWorkout())!
    expect(after.restUntil).toBeGreaterThan(Date.now())
    expect(after.currentExerciseId).toBe('tirage-vertical')
    expect((await db.sets.where('workoutId').equals(id).first())?.setIndex).toBe(0)
    expect((await db.machineSettings.get('tirage-vertical'))?.currentWeightKg).toBe(25)
  })

  it('passe au cardio quand toutes les séries sont faites', async () => {
    await startWorkout(2, false)
    let w = (await getActiveWorkout())!
    const exercises = (await import('../data/program')).getSession(2).exercises
    for (const ex of exercises) {
      for (let i = 0; i < ex.sets; i++) {
        await logSet(w, { exerciseId: ex.id, weightKg: 10, reps: 10 }, 60)
        w = (await getActiveWorkout())!
      }
    }
    expect(w.phase).toBe('cardio')
    await finishWorkout(w.id!, 30)
    expect(await getActiveWorkout()).toBeUndefined()
  })

  it('abandonne une séance sans laisser de séries', async () => {
    const id = await startWorkout(3, false)
    await logSet(
      (await getActiveWorkout())!,
      { exerciseId: 'developpe-couche', weightKg: 8, reps: 10 },
      90,
    )
    await cancelWorkout(id)
    expect(await db.sets.count()).toBe(0)
    expect(await db.workouts.count()).toBe(0)
  })
})

describe('réglages machine', () => {
  it('enregistre les réglages et ignore une note vide', async () => {
    await saveMachineSetting('leg-press', {
      settings: ' Dossier 3 ',
      currentWeightKg: 80,
      note: '  ',
    })
    expect(await db.machineSettings.get('leg-press')).toMatchObject({
      settings: 'Dossier 3',
      currentWeightKg: 80,
      note: undefined,
    })
  })
})
