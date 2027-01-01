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
  /** Se fait un côté après l'autre (par jambe, par bras, par côté). */
  perSide?: boolean
}

const ALTERNATIVES: Alternative[] = [
  // Dos & épaules
  {
    id: 'rowing-assis-poulie',
    name: 'Rowing assis à la poulie basse',
    replaces: ['tirage-vertical', 'rowing-machine', 'rowing-penche'],
    tip: 'Dos droit, tire les coudes vers l’arrière et serre les omoplates.',
  },
  {
    id: 'tirage-vertical-serre',
    name: 'Tirage vertical prise serrée',
    replaces: ['tirage-vertical'],
    tip: 'Mains rapprochées, tire la barre vers le haut de la poitrine.',
  },
  {
    id: 'rowing-un-bras',
    name: 'Rowing un bras haltère',
    replaces: ['rowing-machine'],
    perSide: true,
    tip: 'Genou et main sur le banc, dos plat : tire l’haltère vers la hanche, coude près du corps.',
  },
  {
    id: 'developpe-epaules-machine',
    name: 'Développé épaules à la machine',
    replaces: ['developpe-epaules'],
    tip: 'Dos bien calé, pousse sans verrouiller les coudes.',
  },
  // Bras
  // Poitrine
  {
    id: 'elevations-laterales-assise',
    name: 'Élévations latérales assise',
    replaces: ['elevations-laterales'],
    tip: 'Assise au bout d’un banc, dos droit : monte les haltères jusqu’aux épaules, sans élan.',
  },
  {
    id: 'curl-marteau',
    name: 'Curl marteau haltères',
    replaces: ['curl-biceps'],
    tip: 'Paumes face à face, coudes collés au corps, monte et descends sans balancer.',
  },
  {
    id: 'extension-triceps-nuque',
    name: 'Extension triceps au-dessus de la tête',
    replaces: ['kickback-triceps'],
    tip: 'Un haltère tenu à deux mains au-dessus de la tête : plie les coudes vers l’arrière, puis tends les bras.',
  },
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
    replaces: ['developpe-incline'],
    tip: 'Coudes légèrement fléchis, rapproche les bras devant toi.',
  },
  {
    id: 'ecarte',
    name: 'Écarté haltères sur banc',
    replaces: ['developpe-incline'],
    tip: 'Coudes légèrement fléchis, ouvre les bras jusqu’à sentir la poitrine s’étirer, puis referme.',
  },
  {
    id: 'extension-triceps',
    name: 'Extension triceps allongée aux haltères',
    replaces: ['kickback-triceps'],
    tip: 'Allongée sur le banc, coudes pointés vers le plafond : plie vers le front, puis tends les bras.',
  },
  // Jambes
  {
    id: 'squat-smith',
    name: 'Squat à la Smith machine',
    replaces: ['squat-goblet', 'leg-press'],
    tip: 'Pieds un peu en avant de la barre, genoux dans l’axe des pieds.',
  },
  {
    // Autre machine, autre poids à vide : sa progression est suivie à part.
    id: 'hip-thrust-femmes',
    name: 'Hip thrust machine Picasso',
    replaces: ['hip-thrust'],
    tip: 'Menton rentré, pousse dans les talons et serre fort les fesses 1 s en haut, sans creuser le bas du dos.',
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
    replaces: ['step-down'],
    tip: 'Monte les hanches et marque une pause en haut.',
  },
  {
    id: 'souleve-roumain-barre',
    name: 'RDL à la barre (soulevé de terre roumain)',
    replaces: ['leg-curl-allonge', 'souleve-roumain'],
    tip: 'Barre près des jambes, recule les fesses, dos plat.',
  },
  {
    id: 'leg-press-pieds-hauts',
    name: 'Leg press assise pieds hauts',
    replaces: ['leg-press'],
    tip: 'Pieds hauts sur la plateforme : pousse avec les talons, sans verrouiller les genoux. Plus de fessiers et d’ischios.',
  },
  {
    id: 'squat-sumo-haltere',
    name: 'Squat sumo haltère',
    replaces: ['hip-adductor'],
    tip: 'Pieds larges et tournés vers l’extérieur, descends en ouvrant les genoux.',
  },
  {
    id: 'kickback-machine',
    name: 'Kickback fessier à la machine',
    perSide: true,
    replaces: ['step-down', 'abducteur'],
    tip: 'Pousse la jambe vers l’arrière sans cambrer le dos.',
  },
  // Abdos
  {
    id: 'dead-bug',
    name: 'Dead bug',
    replaces: ['planche', 'crunch-machine'],
    tip: 'Allongée, bas du dos collé au sol, tends un bras et la jambe opposée.',
    bodyweight: true,
    timed: true,
  },
  {
    id: 'gainage-lateral-genou',
    name: 'Gainage latéral sur le genou',
    perSide: true,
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
    // « Par côté » ne se transmet pas : un rowing à la machine se fait à deux bras.
    perSide: alt.perSide ?? false,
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

/**
 * Pour corriger une séance passée : la place de l'exercice dans la séance, et ceux qu'on peut
 * mettre à sa place (même type de mesure, et pas déjà faits dans la séance).
 */
export function corrections(
  workout: Pick<Workout, 'sessionId' | 'swaps'>,
  exerciseId: string,
  doneIds: string[],
): { slotId?: string; options: Exercise[] } {
  const slots = getSession(workout.sessionId).exercises
  const original = originalOf(workout, exerciseId)
  const slot =
    slots.find((e) => e.id === original) ??
    // Exercice retiré du programme : il reprend la place, encore vide, de celui qu'il remplaçait.
    slots.find(
      (e) =>
        !doneIds.includes(e.id) &&
        !workout.swaps?.[e.id] &&
        alternativesFor(e.id).some((a) => a.id === exerciseId),
    )
  if (!slot) return { options: [] }
  const all = [slot, ...alternativesFor(slot.id)]
  const current = all.find((e) => e.id === exerciseId)
  return {
    slotId: slot.id,
    options: all.filter(
      (e) =>
        !doneIds.includes(e.id) &&
        !!e.timed === !!current?.timed &&
        !!e.bodyweight === !!current?.bodyweight,
    ),
  }
}
