import type { CardioMachine } from '../data/types'
import { getSession } from '../data/program'
import type { CardioPart, Workout } from '../db/db'

export interface CardioField {
  key: string
  label: string
  /** Affiché après la valeur, dans l'historique et le récap. */
  unit: string
  step: number
  min: number
  max: number
  /** Valeur de départ, prudente. */
  start: number
}

export const CARDIO_MACHINES: Record<
  CardioMachine,
  { label: string; emoji: string; tip: string; fields: CardioField[] }
> = {
  tapis: {
    label: 'Tapis incliné',
    emoji: '🏃‍♀️',
    tip: 'Tu dois pouvoir parler, mais pas chanter. Trop facile ? Monte la pente avant la vitesse. Ne te tiens pas aux barres.',
    fields: [
      { key: 'pente', label: 'Pente (%)', unit: ' %', step: 0.5, min: 0, max: 15, start: 5 },
      {
        key: 'vitesse',
        label: 'Vitesse (km/h)',
        unit: ' km/h',
        step: 0.1,
        min: 1,
        max: 20,
        start: 4.5,
      },
    ],
  },
  stepper: {
    label: 'Stepper',
    emoji: '🪜',
    tip: 'Tiens-toi droite, mains posées sur les poignées sans t’appuyer dessus. Tu dois pouvoir parler, mais pas chanter.',
    fields: [{ key: 'niveau', label: 'Niveau', unit: '', step: 1, min: 1, max: 25, start: 4 }],
  },
  velo: {
    label: 'Vélo',
    emoji: '🚲',
    tip: 'Règle la selle pour garder le genou légèrement plié en bas. Tu dois pouvoir parler, mais pas chanter.',
    fields: [{ key: 'niveau', label: 'Résistance', unit: '', step: 1, min: 1, max: 25, start: 5 }],
  },
}

export const CARDIO_ORDER: CardioMachine[] = ['tapis', 'stepper', 'velo']

/** En dessous, changer de machine corrige le choix au lieu d'ajouter un passage. */
const MIN_PART_MS = 60_000

/**
 * Derniers réglages notés sur une machine. On préfère ceux de la même séance : après les jambes,
 * on ne marche pas aussi vite que pendant la séance de cardio.
 */
export function lastCardioValues(
  workouts: Workout[],
  machine: CardioMachine,
  current: Pick<Workout, 'id' | 'sessionId'>,
): Record<string, number> {
  const past = workouts
    .filter((w) => w.id !== current.id && w.cardio?.some((p) => p.machine === machine))
    .sort((a, b) => b.startedAt - a.startedAt)
  const best = past.find((w) => w.sessionId === current.sessionId) ?? past[0]
  const values = best?.cardio?.filter((p) => p.machine === machine).at(-1)?.values
  return Object.fromEntries(
    CARDIO_MACHINES[machine].fields.map((f) => [f.key, values?.[f.key] ?? f.start]),
  )
}

/** Le passage proposé en arrivant au cardio : la machine prévue, avec les derniers réglages. */
export function firstCardioPart(workout: Workout, workouts: Workout[]): CardioPart {
  const machine = getSession(workout.sessionId).cardio[0]?.machine ?? 'tapis'
  return { machine, fromMs: 0, values: lastCardioValues(workouts, machine, workout) }
}

/** Passe sur une autre machine, sans perdre le temps fait sur la précédente. */
export function switchMachine(
  parts: CardioPart[],
  machine: CardioMachine,
  values: Record<string, number>,
  elapsedMs: number,
): CardioPart[] {
  const current = parts.at(-1)
  if (current?.machine === machine) return parts
  const tooShort = !current || elapsedMs - current.fromMs < MIN_PART_MS
  const kept = tooShort ? parts.slice(0, -1) : parts
  const before = kept.at(-1)
  // Retour sur la machine d'avant : on continue simplement ce passage.
  if (before?.machine === machine) return kept
  return [...kept, { machine, values, fromMs: tooShort ? (current?.fromMs ?? 0) : elapsedMs }]
}

function formatValues(part: CardioPart): string[] {
  return CARDIO_MACHINES[part.machine].fields
    .filter((f) => part.values[f.key] !== undefined)
    .map((f) => {
      const value = part.values[f.key]!.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
      return f.unit ? `${value}${f.unit}` : `${f.label.toLowerCase()} ${value}`
    })
}

/** « Tapis incliné 20 min · 5 % · 4,8 km/h », une ligne par machine. */
export function describeCardio(workout: Pick<Workout, 'cardio' | 'cardioMinutes'>): string[] {
  const parts = workout.cardio ?? []
  const total = workout.cardioMinutes ?? 0
  return parts.map((part, i) => {
    const end = parts[i + 1] ? Math.round(parts[i + 1]!.fromMs / 60_000) : total
    const minutes = Math.max(0, end - Math.round(part.fromMs / 60_000))
    return [`${CARDIO_MACHINES[part.machine].label} ${minutes} min`, ...formatValues(part)].join(
      ' · ',
    )
  })
}
