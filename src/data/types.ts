export type SessionId = 1 | 2 | 3 | 4

export type Zone =
  | 'Dos'
  | 'Épaules'
  | 'Poitrine'
  | 'Bras'
  | 'Fessiers'
  | 'Quadriceps'
  | 'Ischios'
  | 'Intérieur des cuisses'
  | 'Abdos'

export interface Exercise {
  /** Identifiant stable, utilisé pour l'historique et les réglages machine. */
  id: string
  name: string
  sets: number
  repsMin: number
  repsMax: number
  restSec: number
  /** Répétitions comptées par bras ou par jambe. */
  perSide?: boolean
  /** Charge volontairement légère (bras : tonifier sans prendre de volume). */
  light?: boolean
  /** Exercice fait au poids du corps (pas de charge à saisir). */
  bodyweight?: boolean
  /** Exercice tenu en secondes (gainage) : repsMin / repsMax sont des secondes. */
  timed?: boolean
  /**
   * Superset : « a » s'enchaîne sans pause avec l'exercice suivant (« b »),
   * puis on récupère après « b ».
   */
  superset?: 'a' | 'b'
  tip?: string
}

export type CardioMachine = 'tapis' | 'stepper' | 'velo'

export interface CardioBlock {
  /** Machine proposée : on peut en choisir une autre pendant la séance. */
  machine: CardioMachine
  minutes: number
  label: string
}

export interface SessionTemplate {
  id: SessionId
  title: string
  shortTitle: string
  emoji: string
  /** Durée totale indicative, cardio compris. */
  duration: string
  exercises: Exercise[]
  cardio: CardioBlock[]
}
