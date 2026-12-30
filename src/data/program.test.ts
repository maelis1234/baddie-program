import { describe, expect, it } from 'vitest'
import {
  EXERCISE_ZONE,
  PROGRAM,
  exercisesByZone,
  getSession,
  lightSession,
  totalSets,
  uniqueExercises,
} from './program'

describe('programme', () => {
  it('contient les 4 séances dans l’ordre', () => {
    expect(PROGRAM.map((s) => s.id)).toEqual([1, 2, 3, 4])
  })

  it('a des exercices cohérents', () => {
    for (const session of PROGRAM) {
      const ids = session.exercises.map((e) => e.id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const ex of session.exercises) {
        expect(ex.sets).toBeGreaterThan(0)
        expect(ex.repsMin).toBeLessThanOrEqual(ex.repsMax)
        expect(ex.restSec).toBeGreaterThan(0)
      }
    }
  })

  it('prévoit 20 min de cardio et 5 à 6 exercices de muscu par séance, plus le gainage', () => {
    for (const session of PROGRAM.filter((s) => s.id !== 3)) {
      expect(session.cardio.reduce((sum, c) => sum + c.minutes, 0)).toBe(20)
      // Un superset compte pour un seul bloc ; le gainage est à part.
      const blocks = session.exercises.filter((e) => e.superset !== 'b' && !e.timed).length
      expect(blocks).toBeGreaterThanOrEqual(5)
      expect(blocks).toBeLessThanOrEqual(6)
    }
  })

  it('la séance 3 est un cardio dédié de 40 min', () => {
    expect(getSession(3).cardio.reduce((sum, c) => sum + c.minutes, 0)).toBe(40)
  })

  it('finit chaque séance par 1 min de planche et 1 min de gainage de chaque côté', () => {
    for (const session of PROGRAM) {
      const [planche, lateral] = session.exercises.slice(-2)
      expect(planche).toMatchObject({ id: 'planche', sets: 1, repsMin: 60 })
      expect(lateral).toMatchObject({ id: 'gainage-lateral', sets: 1, repsMin: 60, perSide: true })
    }
  })

  it('chaque superset « a » est suivi de son « b », avec le même nombre de séries', () => {
    for (const session of PROGRAM) {
      session.exercises.forEach((ex, i) => {
        const next = session.exercises[i + 1]
        if (ex.superset === 'a') {
          expect(next?.superset, ex.id).toBe('b')
          expect(next?.sets).toBe(ex.sets)
        }
        if (ex.superset === 'b') expect(session.exercises[i - 1]?.superset, ex.id).toBe('a')
      })
    }
  })

  it('compte les séries d’une séance', () => {
    expect(totalSets(getSession(2))).toBe(18)
  })

  it('associe une zone du corps à chaque exercice', () => {
    for (const ex of uniqueExercises()) {
      expect(EXERCISE_ZONE[ex.id], ex.id).toBeDefined()
    }
    const grouped = exercisesByZone().flatMap((g) => g.exercises)
    expect(grouped).toHaveLength(uniqueExercises().length)
    expect(exercisesByZone()[0]?.zone).toBe('Dos')
  })

  it('liste le gainage une seule fois, pour les 4 séances', () => {
    const planche = uniqueExercises().filter((e) => e.id === 'planche')
    expect(planche).toHaveLength(1)
    expect(planche[0]?.sessions).toEqual([1, 2, 3, 4])
  })
})

describe('semaine légère', () => {
  it('garde la moitié des séries, arrondie au-dessus', () => {
    const light = lightSession(getSession(1))
    expect(light.exercises.map((e) => e.sets)).toEqual([2, 2, 2, 2, 2, 1, 1, 1, 1])
  })
})
