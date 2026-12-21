import { describe, expect, it } from 'vitest'
import { getSession } from '../data/program'
import type { SetLog } from '../db/db'
import {
  countSets,
  findRecords,
  formatClock,
  formatDuration,
  formatSetResult,
  lastPerformance,
  nextIncompleteExercise,
  suggestSet,
  testFeedback,
} from './workout'

const set = (p: Partial<SetLog>): SetLog => ({
  workoutId: 1,
  exerciseId: 'hack-squat',
  setIndex: 0,
  weightKg: 40,
  reps: 10,
  doneAt: 0,
  ...p,
})

const hackSquat = getSession(2).exercises[0]!

describe('nextIncompleteExercise', () => {
  it('passe au suivant puis revient aux exercices sautés', () => {
    const s = getSession(2)
    const counts = countSets([0, 1, 2, 3].map((i) => set({ setIndex: i })))
    expect(nextIncompleteExercise(s, counts, 'hack-squat')?.id).toBe('leg-press')
    expect(nextIncompleteExercise(s, counts, 'hip-adductor')?.id).toBe('hip-adductor')
  })

  it('renvoie undefined quand tout est fait', () => {
    const s = getSession(2)
    const all = s.exercises.flatMap((e) =>
      Array.from({ length: e.sets }, (_, i) => set({ exerciseId: e.id, setIndex: i })),
    )
    expect(nextIncompleteExercise(s, countSets(all))).toBeUndefined()
  })
})

describe('suggestSet', () => {
  const last = [0, 1, 2, 3].map((i) => set({ workoutId: 1, setIndex: i, doneAt: 10 + i }))

  it('reprend la série précédente de la séance en cours', () => {
    const now = [set({ workoutId: 2, weightKg: 42.5, reps: 9 })]
    expect(suggestSet(hackSquat, now, last)).toEqual({ weightKg: 42.5, reps: 9 })
  })

  it('propose +1 kg quand tout le haut de la fourchette est atteint', () => {
    expect(suggestSet(hackSquat, [], last)).toEqual({ weightKg: 41, reps: 10 })
  })

  it('garde la charge si une série était en dessous', () => {
    const harder = last.map((s, i) => (i === 3 ? { ...s, reps: 8 } : s))
    expect(suggestSet(hackSquat, [], harder).weightKg).toBe(40)
  })

  it('utilise la charge des réglages la première fois', () => {
    expect(suggestSet(hackSquat, [], [], 30).weightKg).toBe(30)
  })
})

describe('lastPerformance', () => {
  it('prend la dernière séance terminée, sans la séance en cours', () => {
    const history = [
      set({ workoutId: 1, doneAt: 1, weightKg: 35 }),
      set({ workoutId: 2, doneAt: 5, weightKg: 40 }),
      set({ workoutId: 3, doneAt: 9, weightKg: 45 }),
    ]
    expect(lastPerformance(history, 3).map((s) => s.weightKg)).toEqual([40])
  })
})

describe('findRecords', () => {
  it('repère les charges qui battent le record', () => {
    const previous = [set({ weightKg: 40 }), set({ exerciseId: 'leg-press', weightKg: 80 })]
    const current = [set({ weightKg: 42.5 }), set({ exerciseId: 'leg-press', weightKg: 80 })]
    expect(findRecords(current, previous)).toEqual([
      { exerciseId: 'hack-squat', weightKg: 42.5, gainKg: 2.5 },
    ])
  })
})

describe('formats', () => {
  it('affiche durées et chronos', () => {
    expect(formatDuration(85 * 60000)).toBe('1h25')
    expect(formatDuration(42 * 60000)).toBe('42 min')
    expect(formatClock(90)).toBe('1:30')
    expect(formatClock(-3)).toBe('0:00')
  })

  it('donne un conseil en semaine test', () => {
    expect(testFeedback(2).ok).toBe(true)
    expect(testFeedback(0).ok).toBe(false)
  })
})

describe('gainage', () => {
  const planche = getSession(1).exercises.find((e) => e.id === 'planche')!

  it('est dans les séances 1 et 3, tenu en secondes', () => {
    expect(getSession(3).exercises.map((e) => e.id)).toContain('gainage-lateral')
    expect(planche.timed).toBe(true)
  })

  it('affiche les séries en secondes et repart du dernier temps', () => {
    expect(formatSetResult(planche, { weightKg: 0, reps: 40 })).toBe('40 s')
    expect(suggestSet(planche, [], []).reps).toBe(30)
    expect(suggestSet(planche, [], [set({ exerciseId: 'planche', reps: 40 })]).reps).toBe(40)
  })
})
