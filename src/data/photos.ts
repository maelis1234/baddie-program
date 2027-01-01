/**
 * Photos d'exemple de chaque exercice, tirées de Free Exercise DB
 * (https://github.com/yuhonas/free-exercise-db, domaine public / Unlicense).
 * Deux images : position de départ (0) et d'arrivée (1), dans public/exercices.
 */
const EXERCISE_PHOTO: Record<string, string> = {
  'tirage-vertical': 'lat_pulldown_machine',
  'rowing-un-bras': 'one-arm_dumbbell_row',
  'rowing-penche': 'bent_over_two-dumbbell_row',
  'rowing-machine': 'seated_row_machine',
  'developpe-epaules': 'seated_dumbbell_press',
  'developpe-epaules-machine': 'machine_shoulder_military_press',
  'elevations-laterales': 'side_lateral_raise',
  'developpe-couche': 'dumbbell_bench_press',
  'developpe-incline': 'incline_dumbbell_press',
  'chest-press-machine': 'leverage_chest_press',
  ecarte: 'dumbbell_flyes',
  'pec-deck': 'butterfly',
  'curl-biceps': 'dumbbell_bicep_curl',
  'kickback-triceps': 'tricep_dumbbell_kickback',
  'extension-triceps': 'lying_dumbbell_tricep_extension',
  'hip-thrust': 'hip_thrust_machine',
  'step-down': 'step_down',
  'hip-thrust-femmes': 'barbell_hip_thrust',
  'hip-thrust-smith': 'barbell_hip_thrust',
  'pont-fessier-machine': 'barbell_glute_bridge',
  'kickback-machine': 'glute_kickback',
  abducteur: 'thigh_abductor',
  'squat-sumo-haltere': 'plie_dumbbell_squat',
  'squat-smith': 'smith_machine_squat',
  'squat-goblet': 'goblet_squat',
  'souleve-roumain': 'stiff-legged_dumbbell_deadlift',
  'souleve-roumain-barre': 'romanian_deadlift',
  'leg-curl-allonge': 'lying_leg_curls',
  'hip-adductor': 'thigh_adductor',
  'leg-press': 'leg_press_assise',
  'crunch-machine': 'crunch_machine_assis',
  planche: 'plank',
  'dead-bug': 'dead_bug',
  'gainage-lateral': 'side_bridge',
  'gainage-lateral-genou': 'side_bridge',
  'elevations-laterales-assise': 'seated_side_lateral_raise',
  'curl-marteau': 'hammer_curls',
  'extension-triceps-nuque': 'standing_dumbbell_triceps_extension',
  'rowing-assis-poulie': 'seated_cable_rows',
  'tirage-vertical-serre': 'close-grip_front_lat_pulldown',
}

export const PHOTO_CREDIT = 'Photo d’exemple : Free Exercise DB'

/** Photos ajoutées par Maëlis, qui ne viennent pas de Free Exercise DB. */
const OWN_PHOTOS = new Set([
  'leg_press_assise',
  'lat_pulldown_machine',
  'seated_row_machine',
  'crunch_machine_assis',
])

/** Dessins faits pour l'appli (départ et arrivée). */
const DRAWINGS = new Set(['hip_thrust_machine', 'step_down'])

/** Mention à afficher sous la photo d'exemple d'un exercice. */
export function photoCredit(exerciseId: string): string {
  const slug = EXERCISE_PHOTO[exerciseId] ?? ''
  if (DRAWINGS.has(slug)) return 'Dessin d’exemple'
  return OWN_PHOTOS.has(slug) ? 'Photo d’exemple' : PHOTO_CREDIT
}

/** Les deux images d'exemple (départ, arrivée), ou rien si l'exercice n'en a pas. */
export function examplePhotos(exerciseId: string): [string, string] | undefined {
  const slug = EXERCISE_PHOTO[exerciseId]
  return slug ? [`/exercices/${slug}-0.webp`, `/exercices/${slug}-1.webp`] : undefined
}
