import { describe, expect, it } from 'vitest'
import { PROGRAM, uniqueExercises } from './program'
import { allAlternatives } from './alternatives'
import { EXERCISE_MUSCLES, exerciseMuscleMap, sessionMuscles } from './muscles'

describe('muscles travaillés', () => {
  it('chaque exercice et chaque remplaçant a ses muscles', () => {
    const ids = [...uniqueExercises().map((e) => e.id), ...allAlternatives().map((a) => a.id)]
    for (const id of ids) expect(EXERCISE_MUSCLES[id]?.primary.length, id).toBeGreaterThan(0)
  })

  it('la séance bas du corps travaille surtout les fessiers, puis quadriceps et ischios', () => {
    const { main, extra } = sessionMuscles(PROGRAM[0]!)
    expect(main.map((m) => m.muscle)).toContain('fessiers')
    expect(extra.map((m) => m.muscle)).toEqual(expect.arrayContaining(['quadriceps', 'ischios']))
  })

  it('un exercice : muscles principaux à fond, ceux qui aident à moitié', () => {
    expect(exerciseMuscleMap('hip-thrust')).toEqual({ fessiers: 1, ischios: 0.45 })
  })
})
