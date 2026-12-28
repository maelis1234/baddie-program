import type { Exercise, SessionTemplate } from './types'
import { PROGRAM, getSession, lightSession } from './program'
import type { Workout } from '../db/db'

/**
 * Exercices de remplacement, quand une machine est prise.
 * Ils reprennent les séries, répétitions et récup de l'exercice remplacé,
 * mais leur progression est suivie à part (leur propre identifiant).
 * Tous restent sans impact et sans s'asseoir sur les talons.
 */
interface Alternative {
  id: string
  name: string
  /** Exercices du programme que celui-ci peut remplacer. */
  replaces: string[]
  tip: string
  bodyweight?: boolean
  timed?: boolean
  /** Se fait sur une machine ou une poulie (pas aux poids libres). */
  machine?: boolean
}

const ALTERNATIVES: Alternative[] = [
  // Dos & épaules
  {
    id: 'rowing-assis-poulie',
    name: 'Rowing assis à la poulie basse',
    replaces: ['tirage-vertical', 'rowing-un-bras', 'rowing-penche'],
    tip: 'Dos droit, tire les coudes vers l’arrière et serre les omoplates.',
  },
  {
    id: 'tirage-vertical-serre',
    name: 'Tirage vertical prise serrée',
    replaces: ['tirage-vertical'],
    tip: 'Mains rapprochées, tire la barre vers le haut de la poitrine.',
  },
  {
    id: 'rowing-machine',
    name: 'Rowing à la machine',
    replaces: ['rowing-un-bras', 'rowing-penche'],
    tip: 'Poitrine contre l’appui, tire sans hausser les épaules.',
  },
  {
    id: 'developpe-epaules-machine',
    name: 'Développé épaules à la machine',
    replaces: ['developpe-epaules'],
    tip: 'Dos bien calé, pousse sans verrouiller les coudes.',
  },
  {
    id: 'elevations-laterales-poulie',
    name: 'Élévations latérales à la poulie',
    replaces: ['elevations-laterales'],
    tip: 'Un bras à la fois, monte jusqu’à l’épaule, pas plus haut.',
  },
  // Bras
  {
    id: 'curl-poulie',
    name: 'Curl biceps à la poulie',
    machine: true,
    replaces: ['curl-biceps'],
    tip: 'Coudes collés au corps, monte et descends lentement.',
  },
  {
    id: 'extension-triceps-poulie',
    name: 'Extension triceps à la poulie haute',
    machine: true,
    replaces: ['kickback-triceps', 'extension-triceps'],
    tip: 'Coudes fixes contre le corps, pousse vers le bas.',
  },
  // Poitrine
  {
    id: 'chest-press-machine',
    name: 'Développé couché à la machine',
    replaces: ['developpe-couche', 'developpe-incline'],
    tip: 'Poignées à hauteur de poitrine, pousse sans décoller le dos.',
  },
  {
    id: 'pec-deck',
    name: 'Butterfly à la machine',
    machine: true,
    replaces: ['ecarte'],
    tip: 'Coudes légèrement fléchis, rapproche les bras devant toi.',
  },
  // Jambes
  {
    id: 'squat-goblet',
    name: 'Squat goblet haltère',
    replaces: ['hack-squat', 'leg-press'],
    tip: 'Haltère contre la poitrine, descends profond en gardant le dos droit.',
  },
  {
    id: 'squat-smith',
    name: 'Squat à la Smith machine',
    replaces: ['hack-squat', 'leg-press'],
    tip: 'Pieds un peu en avant de la barre, genoux dans l’axe des pieds.',
  },
  {
    id: 'hip-thrust-smith',
    name: 'Hip thrust à la Smith machine',
    replaces: ['hip-thrust'],
    tip: 'Haut du dos sur le banc, pousse avec les talons et serre les fessiers en haut.',
  },
  {
    id: 'pont-fessier-machine',
    name: 'Pont fessier à la machine',
    replaces: ['hip-thrust', 'kickback-fessier'],
    tip: 'Monte les hanches et marque une pause en haut.',
  },
  {
    id: 'souleve-roumain-barre',
    name: 'Soulevé de terre roumain à la barre',
    replaces: ['leg-curl'],
    tip: 'Barre près des jambes, recule les fesses, dos plat.',
  },
  {
    id: 'leg-press-pieds-bas',
    name: 'Leg press pieds bas',
    replaces: ['leg-extension', 'leg-press'],
    tip: 'Pieds bas et serrés sur la plateforme, descends sans décoller le bassin.',
  },
  {
    id: 'adduction-poulie',
    name: 'Adduction à la poulie basse',
    replaces: ['hip-adductor'],
    tip: 'Sangle à la cheville, ramène la jambe devant l’autre.',
  },
  {
    id: 'leg-curl-allonge',
    name: 'Leg curl allongé',
    replaces: ['leg-curl'],
    tip: 'Hanches collées au banc, ramène les talons vers les fesses.',
  },
  {
    id: 'squat-sumo-haltere',
    name: 'Squat sumo haltère',
    replaces: ['leg-press-pieds-hauts'],
    tip: 'Pieds larges et tournés vers l’extérieur, descends en ouvrant les genoux.',
  },
  {
    id: 'kickback-machine',
    name: 'Kickback fessier à la machine',
    replaces: ['kickback-fessier'],
    tip: 'Pousse la jambe vers l’arrière sans cambrer le dos.',
  },
  {
    id: 'abduction-poulie',
    name: 'Abduction à la poulie basse',
    replaces: ['abducteur'],
    tip: 'Sangle à la cheville, écarte la jambe sur le côté.',
  },
  // Abdos
  {
    id: 'crunch-poulie',
    name: 'Crunch à la poulie haute',
    replaces: ['crunch-machine'],
    tip: 'Debout ou à genoux sur un tapis épais, enroule le buste vers le bas.',
  },
  {
    id: 'dead-bug',
    name: 'Dead bug',
    replaces: ['planche'],
    tip: 'Allongée, bas du dos collé au sol, tends un bras et la jambe opposée.',
    bodyweight: true,
    timed: true,
  },
  {
    id: 'gainage-lateral-genou',
    name: 'Gainage latéral sur le genou',
    replaces: ['gainage-lateral'],
    tip: 'Genou du bas posé, hanches hautes et alignées.',
    bodyweight: true,
    timed: true,
  },
]

function programExercise(id: string): Exercise | undefined {
  for (const s of PROGRAM) {
    const ex = s.exercises.find((e) => e.id === id)
    if (ex) return ex
  }
  return undefined
}

/** L'exercice de remplacement, avec les séries et la récup de celui qu'il remplace. */
export function buildAlternative(alt: Alternative, original: Exercise): Exercise {
  return {
    ...original,
    id: alt.id,
    name: alt.name,
    tip: alt.tip,
    bodyweight: alt.bodyweight ?? false,
    timed: alt.timed ?? false,
    light: original.light,
  }
}

/** Les remplacements possibles pour un exercice du programme. */
export function alternativesFor(exerciseId: string): Exercise[] {
  const original = programExercise(exerciseId)
  if (!original) return []
  return ALTERNATIVES.filter((a) => a.replaces.includes(exerciseId)).map((a) =>
    buildAlternative(a, original),
  )
}

/** La séance telle qu'elle se déroule, avec les exercices remplacés. */
const MACHINE_IDS = new Set(ALTERNATIVES.filter((a) => a.machine).map((a) => a.id))

export function workoutSession(
  workout: Pick<Workout, 'sessionId' | 'swaps' | 'light'>,
): SessionTemplate {
  const base = getSession(workout.sessionId)
  const session = workout.light ? lightSession(base) : base
  const swaps = workout.swaps ?? {}
  if (Object.keys(swaps).length === 0) return session
  return {
    ...session,
    exercises: breakMachineSupersets(
      session.exercises.map((e) => {
        const altId = swaps[e.id]
        const alt = altId ? alternativesFor(e.id).find((a) => a.id === altId) : undefined
        // Le remplaçant garde les séries de la séance (moitié en semaine légère).
        return alt ? { ...alt, sets: e.sets } : e
      }),
    ),
  }
}

/**
 * Un superset se fait aux poids libres, au même endroit. Si l'un des deux exercices
 * est remplacé par une machine, on ne peut plus enchaîner : ils redeviennent séparés.
 */
function breakMachineSupersets(exercises: Exercise[]): Exercise[] {
  return exercises.map((e, i) => {
    if (!e.superset) return e
    const partner = exercises[e.superset === 'a' ? i + 1 : i - 1]
    return MACHINE_IDS.has(e.id) || (partner && MACHINE_IDS.has(partner.id))
      ? { ...e, superset: undefined }
      : e
  })
}

/** L'exercice du programme qu'un exercice de la séance remplace (lui-même s'il n'est pas remplacé). */
export function originalOf(workout: Pick<Workout, 'swaps'>, exerciseId: string): string {
  const entry = Object.entries(workout.swaps ?? {}).find(([, alt]) => alt === exerciseId)
  return entry ? entry[0] : exerciseId
}

/** Tous les remplacements, une fois chacun, rattachés aux séances de l'exercice remplacé. */
export function allAlternatives(): (Exercise & { replaces: string[] })[] {
  return ALTERNATIVES.flatMap((a) => {
    const original = programExercise(a.replaces[0]!)
    return original ? [{ ...buildAlternative(a, original), replaces: a.replaces }] : []
  })
}
