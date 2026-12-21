import type { Measurement } from '../db/db'

export type MetricKey = 'waistCm' | 'hipsCm' | 'thighCm' | 'armCm' | 'chestCm' | 'weightKg'

export const METRICS: { key: MetricKey; label: string; unit: 'cm' | 'kg'; optional?: boolean }[] = [
  { key: 'waistCm', label: 'Tour de taille', unit: 'cm' },
  { key: 'hipsCm', label: 'Hanches', unit: 'cm' },
  { key: 'thighCm', label: 'Cuisse', unit: 'cm' },
  { key: 'armCm', label: 'Bras', unit: 'cm' },
  { key: 'chestCm', label: 'Poitrine', unit: 'cm' },
  { key: 'weightKg', label: 'Poids', unit: 'kg', optional: true },
]

/** Une mesure toutes les 2 semaines. */
export const MEASURE_EVERY_DAYS = 14
const DAY = 24 * 3600 * 1000

/** Lit un nombre tapé au clavier (« 72,5 » ou « 72.5 »). Vide ou invalide → undefined. */
export function parseNumber(text: string): number | undefined {
  const t = text.trim().replace(',', '.')
  if (!t) return undefined
  const n = Number(t)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 10) / 10 : undefined
}

export function formatNumber(n: number): string {
  return n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
}

/** Les mesures du plus récent au plus ancien. */
export function sortByDateDesc(list: Measurement[]): Measurement[] {
  return [...list].sort((a, b) => b.date - a.date)
}

/** Dernière valeur connue d'une mesure, et écart avec la valeur précédente. */
export function latestWithDelta(
  list: Measurement[],
  key: MetricKey,
): { value: number; delta?: number } | undefined {
  const values = sortByDateDesc(list)
    .map((m) => m[key])
    .filter((v): v is number => v !== undefined)
  const [value, previous] = values
  if (value === undefined) return undefined
  return {
    value,
    delta: previous === undefined ? undefined : Math.round((value - previous) * 10) / 10,
  }
}

/** Points d'une mesure dans l'ordre chronologique (pour le graphique). */
export function series(list: Measurement[], key: MetricKey): { date: number; value: number }[] {
  return [...list]
    .sort((a, b) => a.date - b.date)
    .flatMap((m) => (m[key] === undefined ? [] : [{ date: m.date, value: m[key] }]))
}

/** Jours avant la prochaine mesure (0 = c'est le jour, négatif = en retard). */
export function daysUntilNext(lastDate: number | undefined, now = Date.now()): number | undefined {
  if (lastDate === undefined) return undefined
  const due = startOfDay(lastDate) + MEASURE_EVERY_DAYS * DAY
  return Math.round((due - startOfDay(now)) / DAY)
}

function startOfDay(t: number): number {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function formatDate(t: number): string {
  return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

export function formatShortDate(t: number): string {
  return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}
