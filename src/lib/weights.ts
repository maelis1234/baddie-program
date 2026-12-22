/** Pas de réglage de la charge quand la machine n'a pas de liste de poids. */
export const WEIGHT_STEP_KG = 1

/**
 * Lit une liste de poids tapée à la main : « 4,5 9 14 18 » ou « 4.5; 9; 14 ».
 * La virgule collée à un chiffre est une virgule décimale (4,5 kg).
 */
export function parseWeights(text: string): number[] {
  const values = text
    .split(/[\s;/·|]+|,(?=\s|$)/)
    .map((part) => Number(part.replace(',', '.')))
    .filter((n) => Number.isFinite(n) && n > 0)
  return [...new Set(values)].sort((a, b) => a - b)
}

/** Une suite régulière : de 5 à 50 tous les 5. */
export function weightRange(from: number, to: number, step: number): number[] {
  if (!(step > 0) || to < from) return []
  const values: number[] = []
  for (let i = 0; values.length < 200; i++) {
    const w = Math.round((from + i * step) * 100) / 100
    if (w > to + 1e-9) break
    values.push(w)
  }
  return values
}

export function formatWeights(values: number[]): string {
  return values.map((v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 2 })).join(' ')
}

/** Le poids disponible le plus proche (le plus léger en cas d'égalité). */
export function snapWeight(weight: number, available?: number[]): number {
  if (!available?.length) return weight
  let best = available[0] as number
  for (const w of available) if (Math.abs(w - weight) < Math.abs(best - weight)) best = w
  return best
}

/** Le cran suivant, vers le haut (+1) ou vers le bas (−1). */
export function stepWeight(weight: number, direction: 1 | -1, available?: number[]): number {
  if (!available?.length) return Math.max(0, weight + direction * WEIGHT_STEP_KG)
  if (direction > 0) return available.find((w) => w > weight) ?? weight
  return [...available].reverse().find((w) => w < weight) ?? weight
}
