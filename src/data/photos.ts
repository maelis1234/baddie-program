/**
 * Photos d'exemple de chaque exercice, tirées de Free Exercise DB
 * (https://github.com/yuhonas/free-exercise-db, domaine public / Unlicense).
 * Deux images : position de départ (0) et d'arrivée (1), dans public/exercices.
 */
const EXERCISE_PHOTO: Record<string, string> = {
  'tirage-vertical': 'wide-grip_lat_pulldown',
  'rowing-un-bras': 'one-arm_dumbbell_row',
  'rowing-penche': 'bent_over_two-dumbbell_row',
  'rowing-assis-poulie': 'seated_cable_rows',
  'tirage-vertical-serre': 'close-grip_front_lat_pulldown',
  'rowing-machine': 'leverage_iso_row',
  'developpe-epaules': 'seated_dumbbell_press',
  'developpe-epaules-machine': 'machine_shoulder_military_press',
  'elevations-laterales': 'side_lateral_raise',
  'elevations-laterales-poulie': 'cable_seated_lateral_raise',
  oiseau: 'seated_bent-over_rear_delt_raise',
  'oiseau-machine': 'reverse_flyes',
  'developpe-couche': 'dumbbell_bench_press',
  'developpe-incline': 'incline_dumbbell_press',
  'chest-press-machine': 'leverage_chest_press',
  ecarte: 'dumbbell_flyes',
  'pec-deck': 'butterfly',
  'pompes-banc': 'incline_push-up',
  'curl-biceps': 'dumbbell_bicep_curl',
  'curl-poulie': 'standing_biceps_cable_curl',
  'kickback-triceps': 'tricep_dumbbell_kickback',
  'extension-triceps': 'lying_dumbbell_tricep_extension',
  'extension-triceps-poulie': 'triceps_pushdown_-_rope_attachment',
  'hip-thrust': 'barbell_hip_thrust',
  'hip-thrust-smith': 'barbell_hip_thrust',
  'pont-fessier-machine': 'barbell_glute_bridge',
  'leg-press-pieds-hauts': 'leg_press',
  'kickback-fessier': 'one-legged_cable_kickback',
  'kickback-machine': 'glute_kickback',
  abducteur: 'thigh_abductor',
  'squat-sumo-haltere': 'plie_dumbbell_squat',
  'hack-squat': 'hack_squat',
  'squat-smith': 'smith_machine_squat',
  'squat-goblet': 'goblet_squat',
  'leg-press': 'leg_press',
  'leg-press-pieds-bas': 'narrow_stance_leg_press',
  'leg-extension': 'leg_extensions',
  'souleve-jambes-tendues': 'stiff-legged_dumbbell_deadlift',
  'souleve-roumain-barre': 'romanian_deadlift',
  'leg-curl': 'seated_leg_curl',
  'leg-curl-allonge': 'lying_leg_curls',
  'hip-adductor': 'thigh_adductor',
  'adduction-poulie': 'cable_hip_adduction',
  'crunch-machine': 'ab_crunch_machine',
  'crunch-poulie': 'cable_crunch',
  planche: 'plank',
  'dead-bug': 'dead_bug',
  'gainage-lateral': 'side_bridge',
  'gainage-lateral-genou': 'side_bridge',
}

export const PHOTO_CREDIT = 'Photo d’exemple : Free Exercise DB'

/** Les deux images d'exemple (départ, arrivée), ou rien si l'exercice n'en a pas. */
export function examplePhotos(exerciseId: string): [string, string] | undefined {
  const slug = EXERCISE_PHOTO[exerciseId]
  return slug ? [`/exercices/${slug}-0.webp`, `/exercices/${slug}-1.webp`] : undefined
}
