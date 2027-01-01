import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import {
  cancelWorkout,
  finishWorkout,
  getActiveWorkout,
  logSet,
  removeSet,
  saveMachinePhoto,
  saveMachineSetting,
  saveWorkoutEffort,
  swapExercise,
  undoLastSet,
  updateSet,
  startWorkout,
} from './workouts'
import { workoutSession } from '../data/alternatives'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('séance en cours', () => {
  it('démarre une séance et la retrouve après fermeture', async () => {
    const id = await startWorkout(2)
    expect(await startWorkout(1)).toBe(id)
    const active = await getActiveWorkout()
    expect(active).toMatchObject({
      sessionId: 2,
      phase: 'warmup',
      currentExerciseId: 'tirage-vertical',
    })
  })

  it('enregistre une série, lance le repos et retient la charge', async () => {
    const id = await startWorkout(2)
    const w = (await getActiveWorkout())!
    await logSet(w, { exerciseId: 'tirage-vertical', weightKg: 25, reps: 10 }, 90)
    const after = (await getActiveWorkout())!
    expect(after.restUntil).toBeGreaterThan(Date.now())
    expect(after.currentExerciseId).toBe('tirage-vertical')
    expect((await db.sets.where('workoutId').equals(id).first())?.setIndex).toBe(0)
    expect((await db.machineSettings.get('tirage-vertical'))?.currentWeightKg).toBe(25)
  })

  it('garde les poids disponibles de la machine quand une série est validée', async () => {
    await saveMachineSetting('tirage-vertical', {
      settings: 'siège 4',
      availableWeights: [5, 10, 15, 20, 25],
    })
    await startWorkout(2)
    const w = (await getActiveWorkout())!
    await logSet(w, { exerciseId: 'tirage-vertical', weightKg: 25, reps: 10 }, 90)
    expect(await db.machineSettings.get('tirage-vertical')).toMatchObject({
      settings: 'siège 4',
      currentWeightKg: 25,
      availableWeights: [5, 10, 15, 20, 25],
    })
  })

  it('passe au cardio quand toutes les séries sont faites', async () => {
    await startWorkout(1)
    let w = (await getActiveWorkout())!
    const exercises = (await import('../data/program')).getSession(1).exercises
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
    const id = await startWorkout(4)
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

describe('corriger une séance', () => {
  it('annule la dernière série et revient sur son exercice, sans récup', async () => {
    const id = await startWorkout(2)
    await logSet(
      (await getActiveWorkout())!,
      { exerciseId: 'tirage-vertical', weightKg: 25, reps: 10 },
      90,
    )
    await undoLastSet((await getActiveWorkout())!)
    const w = (await getActiveWorkout())!
    expect(await db.sets.where('workoutId').equals(id).count()).toBe(0)
    expect(w).toMatchObject({ currentExerciseId: 'tirage-vertical', phase: 'exercises' })
    expect(w.restUntil).toBeUndefined()
  })

  it('corrige une série et renumérote après une suppression', async () => {
    const id = await startWorkout(2)
    for (const reps of [10, 9, 8]) {
      await logSet(
        (await getActiveWorkout())!,
        { exerciseId: 'tirage-vertical', weightKg: 25, reps },
        90,
      )
    }
    const sets = await db.sets.where('workoutId').equals(id).sortBy('setIndex')
    await updateSet(sets[1]!.id!, { weightKg: 27.5, reps: 10 })
    await removeSet(sets[0]!)
    const after = await db.sets.where('workoutId').equals(id).sortBy('setIndex')
    expect(after.map((s) => [s.setIndex, s.weightKg, s.reps])).toEqual([
      [0, 27.5, 10],
      [1, 25, 8],
    ])
  })

  it('remplace un exercice, enchaîne sur la suite et note l’effort', async () => {
    const id = await startWorkout(1)
    await swapExercise((await getActiveWorkout())!, 'squat-goblet', 'squat-goblet')
    let w = (await getActiveWorkout())!
    expect(w.currentExerciseId).toBe('squat-goblet')
    for (let i = 0; i < 3; i++) {
      await logSet(w, { exerciseId: 'squat-goblet', weightKg: 12, reps: 10 }, 120)
      w = (await getActiveWorkout())!
    }
    expect(w.currentExerciseId).toBe('souleve-roumain')
    await saveWorkoutEffort(id, 4)
    expect((await db.workouts.get(id))?.effort).toBe(4)
    await saveWorkoutEffort(id, undefined)
    expect((await db.workouts.get(id))?.effort).toBeUndefined()
  })
})

describe('semaine légère', () => {
  it('la 7e semaine du programme, la séance passe en semaine légère', async () => {
    const sixWeeksAgo = Date.now() - 6 * 7 * 24 * 3600 * 1000
    await db.workouts.add({
      sessionId: 2,
      startedAt: sixWeeksAgo,
      endedAt: sixWeeksAgo + 1,
      phase: 'done',
    })
    await startWorkout(1)
    const w = (await getActiveWorkout())!
    expect(w.light).toBe(true)
    expect(workoutSession(w).exercises[0]?.sets).toBe(2)
  })

  it('les autres semaines, la séance est normale', async () => {
    await startWorkout(1)
    expect((await getActiveWorkout())!.light).toBeUndefined()
  })
})

describe('séance cardio seule', () => {
  it('démarre directement sur le cardio, sans échauffement ni exercice', async () => {
    const id = await startWorkout(4)
    expect(await db.workouts.get(id)).toMatchObject({ phase: 'cardio' })
  })
})

describe('photos de la machine', () => {
  it('garde une photo de départ et une d’arrivée, remplaçables séparément', async () => {
    await saveMachinePhoto('hip-thrust', 'a', 'end')
    await saveMachinePhoto('hip-thrust', 'b', 'end')
    await saveMachinePhoto('hip-thrust', 'c')
    expect(await db.photos.get('hip-thrust')).toMatchObject({ dataUrl: 'c', endDataUrl: 'b' })
  })
})
