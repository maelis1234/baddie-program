import { describe, expect, it } from 'vitest'
import { EXERCISE_ZONE, PROGRAM } from '../data/program'
import { needsWarmup, warmupSets } from './warmup'

const zoneOf = (id: string) => EXERCISE_ZONE[id]

describe('échauffement', () => {
  it('8 à 50 % puis 3 à 75 %, comme 18 et 27 kg avant 36 kg', () => {
    expect(warmupSets(36)).toEqual([
      { reps: 8, weightKg: 18 },
      { reps: 3, weightKg: 27 },
    ])
  })

  it('utilise les poids qui existent sur la machine', () => {
    expect(warmupSets(36, [4.5, 9, 14, 18, 23, 27, 32, 36])).toEqual([
      { reps: 8, weightKg: 18 },
      { reps: 3, weightKg: 27 },
    ])
  })

  it('sans charge connue, propose du très léger', () => {
    expect(warmupSets(0)).toEqual([{ reps: 8 }, { reps: 3 }])
  })

  it('pas d’échauffement quand la machine est déjà au plus léger', () => {
    expect(warmupSets(5, [5, 10])).toEqual([])
  })

  it('seulement pour le premier exercice lourd de chaque zone', () => {
    const quad = PROGRAM[0]!.exercises
    const withWarmup = quad.filter((e) => needsWarmup(quad, e.id, zoneOf)).map((e) => e.id)
    expect(withWarmup).toEqual(['hip-thrust', 'squat-goblet', 'souleve-roumain'])
    const back = PROGRAM[1]!.exercises
    expect(back.filter((e) => needsWarmup(back, e.id, zoneOf)).map((e) => e.id)).toEqual([
      'tirage-vertical',
      'developpe-couche',
      'developpe-epaules',
    ])
  })
})
