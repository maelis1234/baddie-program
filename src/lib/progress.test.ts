import { describe, expect, it } from 'vitest'
import { getSession } from '../data/program'
import type { SetLog } from '../db/db'
import { bestPerWorkout, formatMinutes, latestRecords, totalGain } from './progress'

const hack = getSession(2).exercises.find((e) => e.id === 'squat-goblet')!
const planche = getSession(1).exercises.find((e) => e.id === 'planche')!
const s = (p: Partial<SetLog>): SetLog => ({
  workoutId: 1,
  exerciseId: 'squat-goblet',
  setIndex: 0,
  weightKg: 40,
  reps: 10,
  doneAt: 0,
  ...p,
})

const sets: SetLog[] = [
  s({ workoutId: 1, weightKg: 35, doneAt: 1 }),
  s({ workoutId: 1, weightKg: 36, doneAt: 2 }),
  s({ workoutId: 2, weightKg: 38, doneAt: 10 }),
  s({ workoutId: 3, weightKg: 37, doneAt: 20 }),
  s({ workoutId: 4, weightKg: 40, doneAt: 30 }),
  s({ workoutId: 4, exerciseId: 'planche', weightKg: 0, reps: 30, doneAt: 31 }),
  s({ workoutId: 5, exerciseId: 'planche', weightKg: 0, reps: 35, doneAt: 40 }),
]

describe('progrès', () => {
  it('garde la meilleure série de chaque séance', () => {
    expect(bestPerWorkout(hack, sets).map((p) => p.value)).toEqual([36, 38, 37, 40])
  })

  it('calcule la progression depuis le début', () => {
    expect(totalGain(hack, sets)).toEqual({ first: 36, best: 40, gain: 4 })
    expect(totalGain(planche, sets)).toEqual({ first: 30, best: 35, gain: 5 })
  })

  it('liste le dernier record de chaque exercice', () => {
    expect(latestRecords([hack, planche], sets)).toEqual([
      { exerciseId: 'planche', date: 40, value: 35, gain: 5 },
      { exerciseId: 'squat-goblet', date: 30, value: 40, gain: 2 },
    ])
  })

  it('affiche les durées de cardio', () => {
    expect(formatMinutes(45)).toBe('45 min')
    expect(formatMinutes(390)).toBe('6 h 30')
    expect(formatMinutes(120)).toBe('2 h')
  })
})
