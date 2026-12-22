import { describe, expect, it } from 'vitest'
import { uniqueExercises } from './program'
import { allAlternatives } from './alternatives'
import { startingWeight } from './startingWeights'
import { suggestSet } from '../lib/workout'

describe('charges de départ', () => {
  it('chaque exercice chargé a une charge de départ', () => {
    const all = [...uniqueExercises(), ...allAlternatives()].filter((e) => !e.bodyweight)
    for (const e of all) expect(startingWeight(e.id), e.id).toBeGreaterThan(0)
  })

  it('reprend ce qu’elle fait déjà à la maison', () => {
    expect(startingWeight('elevations-laterales')).toBe(3)
    expect(startingWeight('squat-goblet')).toBe(12)
    expect(startingWeight('squat-sumo-haltere')).toBe(12)
  })

  it('sert de proposition la première fois, sans écraser une charge notée', () => {
    const lateral = uniqueExercises().find((e) => e.id === 'elevations-laterales')!
    expect(suggestSet(lateral, [], []).weightKg).toBe(3)
    expect(suggestSet(lateral, [], [], 0).weightKg).toBe(3)
    expect(suggestSet(lateral, [], [], 4).weightKg).toBe(4)
  })
})
