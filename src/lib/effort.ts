/** Échelle d'effort ressenti, de 1 à 5. */
export const EFFORTS = [
  { value: 1, emoji: '😌', label: 'Très facile' },
  { value: 2, emoji: '🙂', label: 'Facile' },
  { value: 3, emoji: '💪', label: 'Moyen' },
  { value: 4, emoji: '🥵', label: 'Dur' },
  { value: 5, emoji: '🔥', label: 'Très dur' },
] as const

export function effortLabel(effort: number | undefined): string | undefined {
  const e = EFFORTS.find((x) => x.value === effort)
  return e ? `Effort ${e.value}/5 ${e.emoji} ${e.label.toLowerCase()}` : undefined
}
