import { describe, expect, it } from 'vitest'
import { consistencyGrid, weekStreak } from './consistency'

// Dimanche 20 décembre 2026, 19 h
const now = new Date(2026, 11, 20, 19).getTime()
const at = (m: number, d: number) => new Date(2026, m, d, 18).getTime()

describe('régularité', () => {
  it('12 semaines de 7 jours, du lundi au dimanche, la semaine en cours en dernier', () => {
    const grid = consistencyGrid([], [], now)
    expect(grid).toHaveLength(12)
    expect(grid.every((w) => w.length === 7)).toBe(true)
    expect(new Date(grid.at(-1)![0]!.date).getDate()).toBe(14)
    expect(new Date(grid.at(-1)![6]!.date).getDate()).toBe(20)
  })

  it('marque les jours de muscu (séances terminées) et de Kore', () => {
    const grid = consistencyGrid(
      [
        { sessionId: 1, startedAt: at(11, 14), endedAt: at(11, 14) + 1 },
        { sessionId: 2, startedAt: at(11, 16) },
      ],
      [{ date: at(11, 15) }],
      now,
    )
    const week = grid.at(-1)!
    expect(week[0]).toMatchObject({ muscu: true, kore: false })
    expect(week[1]).toMatchObject({ muscu: false, kore: true })
    expect(week[2]!.muscu).toBe(false)
  })

  it('compte les semaines d’affilée avec 3 séances ou plus', () => {
    const days = [7, 9, 11, 14, 16, 18]
    const workouts = days.map((d) => ({
      sessionId: 1 as const,
      startedAt: at(11, d),
      endedAt: at(11, d) + 1,
    }))
    expect(weekStreak(consistencyGrid(workouts, [], now))).toBe(2)
  })
})
