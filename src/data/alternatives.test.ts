import { describe, expect, it } from 'vitest'
import { PROGRAM, uniqueExercises } from './program'
import { allAlternatives, alternativesFor, originalOf, workoutSession } from './alternatives'

describe('remplacements', () => {
  it('chaque exercice du programme a au moins un remplacement', () => {
    for (const e of uniqueExercises()) expect(alternativesFor(e.id).length, e.id).toBeGreaterThan(0)
  })

  it('les identifiants des remplacements ne reprennent pas ceux du programme', () => {
    const programIds = new Set(uniqueExercises().map((e) => e.id))
    const ids = allAlternatives().map((a) => a.id)
    expect(ids.filter((id) => programIds.has(id))).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('reprend les séries et la récup de l’exercice remplacé', () => {
    const goblet = PROGRAM[1]!.exercises[0]!
    const smith = alternativesFor('squat-goblet').find((a) => a.id === 'squat-smith')!
    expect(smith).toMatchObject({
      sets: goblet.sets,
      repsMin: goblet.repsMin,
      restSec: goblet.restSec,
    })
  })

  it('applique les remplacements à la séance', () => {
    const w = { sessionId: 2 as const, swaps: { 'squat-goblet': 'squat-smith' } }
    expect(workoutSession(w).exercises[0]?.id).toBe('squat-smith')
    expect(originalOf(w, 'squat-smith')).toBe('squat-goblet')
    expect(originalOf(w, 'leg-press')).toBe('leg-press')
  })
})

describe('supersets et machines', () => {
  it('les supersets du programme se font aux poids libres', () => {
    expect(
      workoutSession({ sessionId: 1 }).exercises.find((e) => e.id === 'curl-biceps')?.superset,
    ).toBe('a')
  })

  it('un superset redevient deux exercices séparés si l’un passe sur une machine', () => {
    const session = workoutSession({ sessionId: 1, swaps: { 'curl-biceps': 'curl-poulie' } })
    expect(session.exercises.find((e) => e.id === 'curl-poulie')?.superset).toBeUndefined()
    expect(session.exercises.find((e) => e.id === 'kickback-triceps')?.superset).toBeUndefined()
  })
})
