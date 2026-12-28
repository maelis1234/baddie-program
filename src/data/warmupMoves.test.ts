import { describe, expect, it } from 'vitest'
import { WARMUP_LEGS, WARMUP_UPPER } from './warmupMoves'

describe('échauffement', () => {
  it('ne propose plus de vélo', () => {
    for (const item of [...WARMUP_LEGS, ...WARMUP_UPPER]) expect(item).not.toMatch(/vélo|rameur/i)
  })

  it('haut du corps avec un haltère de 3 kg, jambes avec fentes et squats profonds', () => {
    expect(WARMUP_UPPER.join(' ')).toMatch(/curls.*3\skg/)
    expect(WARMUP_UPPER.join(' ')).toMatch(/au-dessus de la tête/)
    expect(WARMUP_LEGS.join(' ')).toMatch(/fentes/)
    expect(WARMUP_LEGS.join(' ')).toMatch(/squats profonds/)
  })
})
