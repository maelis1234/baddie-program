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
  'rowing-machine': 20,
  // Épaules
  'developpe-epaules': 5,
  'developpe-epaules-machine': 10,
  'elevations-laterales': 3,
  // Poitrine
  'developpe-couche': 6,
  'developpe-incline': 5,
  'chest-press-machine': 15,
  ecarte: 4,
  'pec-deck': 15,
  // Bras (léger : 15 répétitions sans forcer)
  'curl-biceps': 5,
  'kickback-triceps': 3,
  'extension-triceps': 4,
  // Fessiers
  // Matrix Magnum Glute Trainer : 23 kg à vide.
  'hip-thrust': 23,
  'hip-thrust-femmes': 20,
  'hip-thrust-smith': 20,
  'pont-fessier-machine': 20,
  'leg-press-pieds-hauts': 30,
  'kickback-machine': 15,
  abducteur: 25,
  'squat-sumo-haltere': 12,
  // Quadriceps
  'squat-smith': 10,
  'squat-goblet': 12,
  'leg-press': 30,
  // Ischios
  'souleve-roumain': 8,
  'souleve-roumain-barre': 15,
  'leg-curl-allonge': 10,
  // Intérieur des cuisses
  'hip-adductor': 20,
  // Abdos
  'crunch-machine': 15,
  'step-down': 4,
  'elevations-laterales-assise': 3,
  'curl-marteau': 5,
  'extension-triceps-nuque': 5,
  'rowing-assis-poulie': 20,
  'tirage-vertical-serre': 20,
}

export function startingWeight(exerciseId: string): number | undefined {
  return STARTING_WEIGHTS[exerciseId]
}
