import { describe, expect, it } from 'vitest'
import { getSession } from '../data/program'
import type { SetLog } from '../db/db'
import {
  nextAfterSet,
  countSets,
  findRecords,
  formatClock,
  formatDuration,
  formatSetResult,
  lastPerformance,
  nextIncompleteExercise,
  nextWeight,
  suggestSet,
} from './workout'

const set = (p: Partial<SetLog>): SetLog => ({
  workoutId: 1,
  exerciseId: 'squat-goblet',
  setIndex: 0,
  weightKg: 40,
  reps: 10,
  doneAt: 0,
  ...p,
})

const goblet = getSession(1).exercises.find((e) => e.id === 'squat-goblet')!

describe('nextIncompleteExercise', () => {
  it('passe au suivant puis revient aux exercices sautés', () => {
    const s = getSession(1)
    const counts = countSets([0, 1, 2, 3].map((i) => set({ setIndex: i })))
    expect(nextIncompleteExercise(s, counts, 'squat-goblet')?.id).toBe('souleve-roumain')
    expect(nextIncompleteExercise(s, counts, 'abducteur')?.id).toBe('abducteur')
  })

  it('renvoie undefined quand tout est fait', () => {
    const s = getSession(1)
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
    expect(suggestSet(goblet, now, last)).toEqual({ weightKg: 42.5, reps: 9 })
  })

  it('monte d’un cran quand tout le haut de la fourchette est atteint', () => {
    expect(suggestSet(goblet, [], last)).toEqual({ weightKg: 45, reps: 10 })
  })

  it('garde la charge si une série était en dessous', () => {
    const harder = last.map((s, i) => (i === 3 ? { ...s, reps: 8 } : s))
    expect(suggestSet(goblet, [], harder).weightKg).toBe(40)
  })

  it('utilise la charge des réglages la première fois', () => {
    expect(suggestSet(goblet, [], [], 30).weightKg).toBe(30)
  })

  it('monte au poids suivant de la machine quand ses poids sont notés', () => {
    expect(suggestSet(goblet, [], last, undefined, [35, 40, 45]).weightKg).toBe(45)
    const harder = last.map((s, i) => (i === 3 ? { ...s, reps: 8 } : s))
    expect(suggestSet(goblet, [], harder, undefined, [35, 40, 45]).weightKg).toBe(40)
  })
})

describe('nextWeight', () => {
  /** Séries « charge × reps » d'une séance passée. */
  const sets = (...list: [number, number][]) =>
    list.map(([weightKg, reps], i) => set({ weightKg, reps, setIndex: i }))
  const ex = (id: string) =>
    [...getSession(1).exercises, ...getSession(2).exercises].find((e) => e.id === id)!

  it('part de la charge la plus lourde réussie, pas de la première série', () => {
    const next = nextWeight(goblet, sets([12, 14], [12, 14], [14, 10]))
    expect(next).toEqual({ weightKg: 14, move: 'same' })
    expect(nextWeight(ex('leg-press'), sets([45, 12], [45, 12], [49, 10])).weightKg).toBe(49)
  })

  it('ignore une charge essayée mais trop lourde', () => {
    const next = nextWeight(ex('tirage-vertical'), sets([20, 12], [25, 13], [32, 5], [27, 8]))
    expect(next).toEqual({ weightKg: 25, move: 'same' })
  })

  it('monte d’un cran adapté à la charge', () => {
    const rdl = ex('souleve-roumain')
    expect(nextWeight(rdl, sets([8, 12], [8, 12], [8, 12])).weightKg).toBe(9)
    expect(nextWeight(rdl, sets([12, 12], [12, 12], [12, 13]))).toEqual({
      weightKg: 14,
      move: 'up',
    })
    const hip = sets([23, 10], [23, 10], [23, 10], [23, 10])
    expect(nextWeight(ex('hip-thrust'), hip, undefined, [23, 28, 33]).weightKg).toBe(28)
  })

  it('baisse d’un cran si aucune série n’était proche du minimum', () => {
    const curl = ex('curl-biceps')
    expect(nextWeight(curl, sets([6, 10], [6, 8]))).toEqual({ weightKg: 5, move: 'down' })
    expect(nextWeight(curl, sets([6, 14], [6, 12])).move).toBe('same')
  })

  it('allège pendant la séance quand la série est bien trop lourde', () => {
    const lat = ex('tirage-vertical')
    expect(suggestSet(lat, sets([32, 5]), [])).toEqual({ weightKg: 30, reps: 10 })
    expect(suggestSet(lat, sets([27, 9]), [])).toEqual({ weightKg: 27, reps: 9 })
  })

  it('ne prend pas 0 kg pour une vraie charge', () => {
    expect(nextWeight(ex('hip-thrust'), sets([0, 10]))).toEqual({ weightKg: 23, move: 'first' })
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
      { exerciseId: 'squat-goblet', weightKg: 42.5, gainKg: 2.5 },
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
})

describe('gainage', () => {
  const planche = getSession(2).exercises.find((e) => e.id === 'planche')!

  it('est dans les séances de muscu, tenu en secondes', () => {
    expect(getSession(3).exercises.map((e) => e.id)).toContain('gainage-lateral')
    expect(planche.timed).toBe(true)
  })

  it('affiche les séries en secondes et propose toujours l’objectif', () => {
    expect(formatSetResult(planche, { weightKg: 0, reps: 40 })).toBe('40 s')
    expect(suggestSet(planche, [], []).reps).toBe(60)
    expect(suggestSet(planche, [], [set({ exerciseId: 'planche', reps: 70 })]).reps).toBe(60)
    // Un ancien temps plus court (2 × 30 s) ne fait pas redescendre sous la minute.
    expect(suggestSet(planche, [], [set({ exerciseId: 'planche', reps: 32 })]).reps).toBe(60)
  })
})

describe('superset', () => {
  const s1 = getSession(2)
  const counts = (entries: [string, number][]) => new Map(entries)
  const before = s1.exercises
    .filter((e) => !e.superset && e.id !== 'planche')
    .map((e) => [e.id, e.sets] as [string, number])

  it('enchaîne le curl et le kickback sans pause, puis récupère', () => {
    const afterCurl = nextAfterSet(s1, counts([...before, ['curl-biceps', 1]]), 'curl-biceps')
    expect(afterCurl).toMatchObject({ next: { id: 'kickback-triceps' }, rest: false })
    const afterKick = nextAfterSet(
      s1,
      counts([...before, ['curl-biceps', 1], ['kickback-triceps', 1]]),
      'kickback-triceps',
    )
    expect(afterKick).toMatchObject({ next: { id: 'curl-biceps' }, rest: true })
  })

  it('passe à la suite quand le superset est fini', () => {
    const done = counts([...before, ['curl-biceps', 2], ['kickback-triceps', 2]])
    expect(nextAfterSet(s1, done, 'kickback-triceps')).toMatchObject({
      next: { id: 'planche' },
      rest: true,
    })
  })
})

describe('gainage enchaîné', () => {
  it('passe de la planche au gainage latéral sans récup', () => {
    const s = getSession(1)
    const counts = new Map([['planche', 1]])
    const { next, rest } = nextAfterSet(s, counts, 'planche')
    expect(next?.id).toBe('gainage-lateral')
    expect(rest).toBe(false)
  })
})
