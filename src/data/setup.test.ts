import { describe, expect, it } from 'vitest'
import { uniqueExercises } from './program'
import { allAlternatives } from './alternatives'
import { EXERCISE_SETUP, setupOf } from './setup'
import { breathingOf, machineAdjustOf } from './coaching'

describe('consignes de placement', () => {
  it('chaque exercice et chaque remplaçant a 2 ou 3 étapes, un réglage et une respiration', () => {
    const ids = [...uniqueExercises(), ...allAlternatives()].map((e) => e.id)
    for (const id of ids) {
      expect(setupOf(id).length, id).toBeGreaterThanOrEqual(2)
      expect(setupOf(id).length, id).toBeLessThanOrEqual(3)
      expect(machineAdjustOf(id).length, id).toBeGreaterThan(0)
      expect(breathingOf(id), id).toBeDefined()
    }
  })

  it('aucune consigne pour un exercice qui n’existe pas', () => {
    const ids = new Set([...uniqueExercises(), ...allAlternatives()].map((e) => e.id))
    expect(Object.keys(EXERCISE_SETUP).filter((id) => !ids.has(id))).toEqual([])
  })
})
