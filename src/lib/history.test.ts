import { describe, expect, it } from 'vitest'
import type { SetLog, Workout } from '../db/db'
import { getSession } from '../data/program'
import {
  buildHistory,
  formatDay,
  formatWeek,
  groupByWeek,
  setsByExercise,
  summarizeSets,
} from './history'

const day = (d: number, h = 10) => new Date(2027, 0, d, h).getTime()
const workouts: Workout[] = [
  { id: 1, sessionId: 2, startedAt: day(4), endedAt: day(4, 11) },
  { id: 2, sessionId: 1, startedAt: day(12), endedAt: day(12, 11) },
  { id: 3, sessionId: 3, startedAt: day(14) }, // en cours : pas dans l'historique
]
const sets: SetLog[] = [
  { workoutId: 2, exerciseId: 'leg-press', setIndex: 1, weightKg: 70, reps: 12, doneAt: 3 },
  { workoutId: 2, exerciseId: 'squat-goblet', setIndex: 0, weightKg: 40, reps: 10, doneAt: 1 },
  { workoutId: 2, exerciseId: 'leg-press', setIndex: 0, weightKg: 70, reps: 12, doneAt: 2 },
]

describe('historique', () => {
  it('mélange séances terminées et cours Kore, du plus récent au plus ancien', () => {
    const h = buildHistory(workouts, sets, [{ id: 9, date: day(10) }])
    expect(h.map((e) => (e.kind === 'seance' ? `S${e.workout.sessionId}` : 'Kore'))).toEqual([
      'S1',
      'Kore',
      'S2',
    ])
    expect(h[0]?.kind === 'seance' && h[0].sets).toHaveLength(3)
  })

  it('regroupe par semaine, du lundi au dimanche', () => {
    const groups = groupByWeek(buildHistory(workouts, sets, [{ id: 9, date: day(10) }]))
    expect(groups.map((g) => g.entries.length)).toEqual([1, 2])
    expect(formatWeek(groups[0]!.weekStart, day(14))).toBe('Cette semaine')
    expect(formatWeek(groups[1]!.weekStart, day(14))).toBe('La semaine dernière')
  })

  it('range les séries dans l’ordre du programme', () => {
    const groups = setsByExercise(workouts[1]!, sets)
    expect(groups.map((g) => g.exercise.id)).toEqual(['squat-goblet', 'leg-press'])
    expect(groups[1]!.sets.map((s) => s.setIndex)).toEqual([0, 1])
  })

  it('écrit le jour en toutes lettres', () => {
    expect(formatDay(day(14))).toBe('Jeudi 14 janvier')
  })
})

describe('résumé des séries', () => {
  const hack = getSession(1).exercises.find((e) => e.id === 'squat-goblet')!
  const s = (w: number, r: number): SetLog => ({
    workoutId: 1,
    exerciseId: 'squat-goblet',
    setIndex: 0,
    weightKg: w,
    reps: r,
    doneAt: 0,
  })
  it('écrit la charge une seule fois quand elle ne change pas', () => {
    expect(summarizeSets(hack, [s(42.5, 10), s(42.5, 10), s(42.5, 9)])).toBe('42,5 kg × 10, 10, 9')
  })
  it('détaille chaque série quand la charge change', () => {
    expect(summarizeSets(hack, [s(40, 10), s(42.5, 8)])).toBe('40 kg × 10 · 42,5 kg × 8')
  })
})
