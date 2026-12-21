import { describe, expect, it } from 'vitest'
import type { Measurement } from '../db/db'
import { daysUntilNext, latestWithDelta, parseNumber, series } from './measures'

const day = (d: number) => new Date(2027, 0, d, 9).getTime()
const list: Measurement[] = [
  { date: day(1), waistCm: 72, weightKg: 60 },
  { date: day(15), waistCm: 71.5 },
  { date: day(29), waistCm: 70.5, hipsCm: 98 },
]

describe('mesures', () => {
  it('lit les nombres avec une virgule ou un point', () => {
    expect(parseNumber('72,5')).toBe(72.5)
    expect(parseNumber(' 60.25 ')).toBe(60.3)
    expect(parseNumber('')).toBeUndefined()
    expect(parseNumber('abc')).toBeUndefined()
  })

  it('compare la dernière valeur à la précédente', () => {
    expect(latestWithDelta(list, 'waistCm')).toEqual({ value: 70.5, delta: -1 })
    expect(latestWithDelta(list, 'hipsCm')).toEqual({ value: 98, delta: undefined })
    expect(latestWithDelta(list, 'weightKg')).toEqual({ value: 60, delta: undefined })
    expect(latestWithDelta(list, 'armCm')).toBeUndefined()
  })

  it('donne les points dans l’ordre des dates', () => {
    expect(series(list, 'waistCm').map((p) => p.value)).toEqual([72, 71.5, 70.5])
  })

  it('calcule la prochaine mesure, 2 semaines après la dernière', () => {
    expect(daysUntilNext(day(1), day(9))).toBe(6)
    expect(daysUntilNext(day(1), day(17))).toBe(-2)
    expect(daysUntilNext(undefined)).toBeUndefined()
  })
})
