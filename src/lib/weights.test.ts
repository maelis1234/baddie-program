import { describe, expect, it } from 'vitest'
import { formatWeights, parseWeights, snapWeight, stepWeight, weightRange } from './weights'

describe('poids disponibles', () => {
  it('lit une liste tapée à la main, virgule décimale comprise', () => {
    expect(parseWeights('4,5 9 14  18;23 / 9')).toEqual([4.5, 9, 14, 18, 23])
    expect(parseWeights('4.5, 9, 13,5')).toEqual([4.5, 9, 13.5])
    expect(parseWeights('')).toEqual([])
  })

  it('génère une suite régulière', () => {
    expect(weightRange(4.5, 20, 4.5)).toEqual([4.5, 9, 13.5, 18])
    expect(weightRange(5, 1, 5)).toEqual([])
  })

  it('affiche la liste à la française', () => {
    expect(formatWeights([4.5, 9])).toBe('4,5 9')
  })

  it('saute au poids voisin qui existe', () => {
    const stack = [4.5, 9, 14, 18]
    expect(stepWeight(9, 1, stack)).toBe(14)
    expect(stepWeight(9, -1, stack)).toBe(4.5)
    expect(stepWeight(10, 1, stack)).toBe(14)
    expect(stepWeight(18, 1, stack)).toBe(18)
    expect(stepWeight(9, 1)).toBe(10)
    expect(snapWeight(12, stack)).toBe(14)
    expect(snapWeight(0, stack)).toBe(4.5)
  })
})
