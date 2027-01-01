import { describe, expect, it } from 'vitest'
import type { SetLog, Workout } from '../db/db'
import { workoutRecap } from './recap'

const start = new Date(2027, 0, 1, 12, 5).getTime()
const workout: Workout = {
  id: 1,
  sessionId: 1,
  startedAt: start,
  endedAt: start + 75 * 60000,
  cardioMinutes: 20,
  effort: 4,
}
const set = (exerciseId: string, setIndex: number, weightKg: number, reps: number): SetLog => ({
  workoutId: 1,
  exerciseId,
  setIndex,
  weightKg,
  reps,
  doneAt: start + setIndex,
})

describe('récap à copier', () => {
  it('résume la séance, exercice par exercice', () => {
    const text = workoutRecap(workout, [
      set('squat-goblet', 1, 14, 9),
      set('squat-goblet', 0, 14, 10),
      set('planche', 0, 0, 60),
    ])
    expect(text.split('\n')).toEqual([
      'Baddie Program · Séance 1 🍑 Bas du corps',
      'Vendredi 1 janvier',
      'Durée : 1h15 · 3 séries · Cardio : 20 min · Effort 4/5 🥵 dur',
      '',
      '- Squat goblet haltère : 14 kg × 10, 9 (prévu 3 × 8–10)',
      '- Planche sur les avant-bras : 60 s (prévu 1 × 60 s)',
    ])
  })

  it('garde les exercices qui ne sont plus dans le programme', () => {
    expect(workoutRecap(workout, [set('exercice-disparu', 0, 25, 12)])).toContain(
      '- exercice-disparu : 25 kg × 12',
    )
  })

  it('reste lisible pour une séance de cardio seule', () => {
    const text = workoutRecap({ ...workout, sessionId: 4, effort: undefined }, [])
    expect(text).toContain('0 série · Cardio : 20 min')
    expect(text.split('\n')).toHaveLength(3)
  })
})
