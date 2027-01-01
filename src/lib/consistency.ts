import type { KoreClass, Workout } from '../db/db'
import { startOfWeek } from './schedule'

const DAY = 24 * 60 * 60 * 1000

export interface DayCell {
  date: number
  muscu: boolean
  kore: boolean
  future: boolean
}

function dayKey(t: number) {
  const d = new Date(t)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

/**
 * `weeks` semaines (lundi → dimanche), à partir de la première activité : le calendrier se remplit
 * de gauche à droite. Une fois plein, il avance et la semaine en cours reste en dernier.
 */
export function consistencyGrid(
  workouts: Workout[],
  kore: KoreClass[],
  now = Date.now(),
  weeks = 12,
): DayCell[][] {
  const muscu = new Set(workouts.filter((w) => w.endedAt).map((w) => dayKey(w.startedAt)))
  const koreDays = new Set(kore.map((k) => dayKey(k.date)))
  const current = startOfWeek(new Date(now)).getTime()
  const firstActivity = Math.min(
    now,
    ...workouts.filter((w) => w.endedAt).map((w) => w.startedAt),
    ...kore.map((k) => k.date),
  )
  const first = Math.max(
    startOfWeek(new Date(firstActivity)).getTime(),
    current - (weeks - 1) * 7 * DAY,
  )
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      // Midi : évite les décalages au changement d'heure.
      const date = new Date(first + (w * 7 + d) * DAY + 12 * 60 * 60 * 1000)
      date.setHours(0, 0, 0, 0)
      const t = date.getTime()
      return {
        date: t,
        muscu: muscu.has(dayKey(t)),
        kore: koreDays.has(dayKey(t)),
        future: t > now,
      }
    }),
  )
}

/** Les semaines déjà commencées : la dernière est la semaine en cours. */
export function startedWeeks(grid: DayCell[][]): DayCell[][] {
  return grid.filter((week) => !week[0]!.future)
}

/** Semaines d'affilée (en remontant depuis la dernière semaine finie) avec au moins `min` séances. */
export function weekStreak(allWeeks: DayCell[][], min = 3): number {
  const grid = startedWeeks(allWeeks)
  let streak = 0
  for (let w = grid.length - 2; w >= 0; w--) {
    const count = grid[w]!.filter((d) => d.muscu).length
    if (count < min) break
    streak++
  }
  // La semaine en cours compte dès qu'elle atteint le minimum.
  if (grid.at(-1)!.filter((d) => d.muscu).length >= min) streak++
  return streak
}
