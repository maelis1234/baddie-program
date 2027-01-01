import { describe, expect, it } from 'vitest'
import type { Workout } from '../db/db'
import { describeCardio, firstCardioPart, lastCardioValues, switchMachine } from './cardio'

const min = (n: number) => n * 60_000
const walk = (id: number, sessionId: 1 | 4, pente: number, vitesse: number): Workout => ({
  id,
  sessionId,
  startedAt: id,
  endedAt: id + 1,
  cardioMinutes: 20,
  cardio: [{ machine: 'tapis', fromMs: 0, values: { pente, vitesse } }],
})

describe('réglages du cardio', () => {
  it('propose la machine prévue, avec des réglages prudents la première fois', () => {
    expect(firstCardioPart({ id: 9, sessionId: 1, startedAt: 9 }, [])).toEqual({
      machine: 'tapis',
      fromMs: 0,
      values: { pente: 5, vitesse: 4.5 },
    })
  })

  it('reprend les derniers réglages, d’abord ceux de la même séance', () => {
    const past = [walk(1, 1, 4, 4.6), walk(2, 4, 7, 5)]
    expect(lastCardioValues(past, 'tapis', { id: 9, sessionId: 1 })).toMatchObject({ pente: 4 })
    expect(lastCardioValues(past, 'tapis', { id: 9, sessionId: 2 })).toMatchObject({ pente: 7 })
    expect(lastCardioValues(past, 'velo', { id: 9, sessionId: 1 })).toEqual({ niveau: 5 })
  })

  it('garde le temps fait quand on change de machine', () => {
    const start = walk(1, 4, 6, 4.8).cardio!
    const parts = switchMachine(start, 'velo', { niveau: 6 }, min(25))
    expect(describeCardio({ cardio: parts, cardioMinutes: 40 })).toEqual([
      'Tapis incliné 25 min · 6 % · 4,8 km/h',
      'Vélo 15 min · résistance 6',
    ])
  })

  it('un changement tout de suite corrige simplement le choix', () => {
    const start = walk(1, 4, 6, 4.8).cardio!
    expect(switchMachine(start, 'stepper', { niveau: 4 }, 5000)).toEqual([
      { machine: 'stepper', fromMs: 0, values: { niveau: 4 } },
    ])
    const bike = switchMachine(start, 'velo', { niveau: 6 }, min(10))
    expect(switchMachine(bike, 'tapis', {}, min(10) + 5000)).toEqual(start)
  })
})
