/**
 * Charges de départ, pour la toute première fois sur chaque exercice.
 * Volontairement prudentes : mieux vaut finir les séries facilement et monter
 * d'un cran la fois suivante. Haltères : poids d'UN haltère.
 * Machines guidées (hack squat, leg press) : charge ajoutée, sans le chariot.
 * Elle a déjà fait à la maison : élévations latérales 3 kg, curl 6 kg,
 * squat et squat sumo 12 kg.
 */
export const STARTING_WEIGHTS: Record<string, number> = {
  // Dos
  'tirage-vertical': 20,
  'rowing-un-bras': 8,
  'rowing-penche': 6,
  'rowing-assis-poulie': 20,
  'tirage-vertical-serre': 20,
  'rowing-machine': 20,
  // Épaules
  'developpe-epaules': 5,
  'developpe-epaules-machine': 10,
  'elevations-laterales': 3,
  'elevations-laterales-poulie': 2.5,
  oiseau: 2,
  'oiseau-machine': 10,
  // Poitrine
  'developpe-couche': 6,
  'developpe-incline': 5,
  'chest-press-machine': 15,
  ecarte: 4,
  'pec-deck': 15,
  // Bras (léger : 15 répétitions sans forcer)
  'curl-biceps': 5,
  'curl-poulie': 5,
  'kickback-triceps': 3,
  'extension-triceps': 4,
  'extension-triceps-poulie': 10,
  // Fessiers
  'hip-thrust': 20,
  'hip-thrust-smith': 20,
  'pont-fessier-machine': 20,
  'leg-press-pieds-hauts': 30,
  'kickback-fessier': 5,
  'kickback-machine': 15,
  abducteur: 25,
  'abduction-poulie': 5,
  'squat-sumo-haltere': 12,
  // Quadriceps
  'hack-squat': 10,
  'squat-smith': 10,
  'squat-goblet': 12,
  'leg-press': 30,
  'leg-press-pieds-bas': 30,
  'leg-extension': 15,
  // Ischios
  'souleve-jambes-tendues': 8,
  'souleve-roumain-barre': 15,
  'leg-curl': 15,
  'leg-curl-allonge': 10,
  // Intérieur des cuisses
  'hip-adductor': 20,
  'adduction-poulie': 5,
  // Abdos
  'crunch-machine': 15,
  'crunch-poulie': 15,
}

export function startingWeight(exerciseId: string): number | undefined {
  return STARTING_WEIGHTS[exerciseId]
}
