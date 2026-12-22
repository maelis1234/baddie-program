import { describe, expect, it } from 'vitest'
import { uniqueExercises } from './program'
import { allAlternatives } from './alternatives'
import { EXERCISE_SETUP, setupOf } from './setup'

describe('consignes de placement', () => {
  it('chaque exercice et chaque remplaçant a 3 étapes', () => {
    const ids = [...uniqueExercises(), ...allAlternatives()].map((e) => e.id)
    for (const id of ids) expect(setupOf(id), id).toHaveLength(3)
  })

  it('aucune consigne pour un exercice qui n’existe pas', () => {
    const ids = new Set([...uniqueExercises(), ...allAlternatives()].map((e) => e.id))
    expect(Object.keys(EXERCISE_SETUP).filter((id) => !ids.has(id))).toEqual([])
  })
})
