export const LOADER_MESSAGES = [
  'On fait chauffer les muscles… 🔥',
  'Échauffement en cours… 💪',
  'Prépare ta gourde, ça arrive 💧',
  'Les haltères arrivent ✨',
  'Baddie mode : activé 💅',
  'On sort les paillettes… ✨',
] as const

export const SET_DONE_MESSAGES = [
  'Une de plus ✨',
  'Série dans la poche 🎀',
  'Bien joué, continue 💖',
  'Encore plus forte qu’hier 💪',
] as const

export function pickRandom<T>(list: readonly T[], random: () => number = Math.random): T {
  const item = list[Math.floor(random() * list.length)]
  if (item === undefined) throw new Error('Liste vide')
  return item
}
