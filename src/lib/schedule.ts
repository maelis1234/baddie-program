import type { SessionId } from '../data/types'

const ORDER: SessionId[] = [1, 2, 3, 4]

/**
 * Prochaine séance : la première de la semaine (1 → 2 → 3 → 4) pas encore faite.
 * Une nouvelle semaine repart de la séance 1.
 */
export function nextSessionId(doneThisWeek: Iterable<SessionId>): SessionId {
  const done = new Set(doneThisWeek)
  return ORDER.find((id) => !done.has(id)) ?? 1
}

/** Début de la semaine (lundi 00:00, heure locale). */
export function startOfWeek(now: Date): Date {
  const d = new Date(now)
  const day = (d.getDay() + 6) % 7 // lundi = 0
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - day)
  return d
}

export function countThisWeek(timestamps: number[], now = new Date()): number {
  const start = startOfWeek(now).getTime()
  return timestamps.filter((t) => t >= start).length
}

/** Numéro de semaine du programme (1 à 12), à partir de la première séance. */
export function programWeek(firstWorkoutAt: number | undefined, now = new Date()): number {
  if (!firstWorkoutAt) return 1
  const first = startOfWeek(new Date(firstWorkoutAt)).getTime()
  const current = startOfWeek(now).getTime()
  const weeks = Math.round((current - first) / (7 * 24 * 3600 * 1000)) + 1
  return Math.max(1, weeks)
}

/** Semaine légère : après 6 semaines, la moitié des séries pour récupérer. */
export const LIGHT_WEEK = 7

export function isLightWeek(week: number): boolean {
  return week === LIGHT_WEEK
}
