import type { SetLog, Workout } from '../db/db'
import { workoutSession } from '../data/alternatives'
import { describeCardio } from './cardio'
import { effortLabel } from './effort'
import { formatDay, otherExercises, setsByExercise, summarizeSets } from './history'
import { formatDuration, repsLabel } from './workout'

/** Récap d'une séance en texte simple, à coller dans une conversation. */
export function workoutRecap(workout: Workout, sets: SetLog[]): string {
  const session = workoutSession(workout)
  const info = [
    workout.endedAt && `Durée : ${formatDuration(workout.endedAt - workout.startedAt)}`,
    `${sets.length} série${sets.length > 1 ? 's' : ''}`,
    workout.cardioMinutes && `Cardio : ${workout.cardioMinutes} min`,
    effortLabel(workout.effort),
    workout.light && 'Semaine légère',
  ].filter(Boolean)
  const lines = [
    ...setsByExercise(workout, sets).map(
      ({ exercise, sets: done }) =>
        `- ${exercise.name} : ${summarizeSets(exercise, done)} (prévu ${repsLabel(exercise)})`,
    ),
    ...otherExercises(workout, sets).map(
      ({ exercise, sets: done }) => `- ${exercise.name} : ${summarizeSets(exercise, done)}`,
    ),
    ...describeCardio(workout).map((line) => `- Cardio : ${line}`),
  ]
  return [
    `Baddie Program · Séance ${session.id} ${session.emoji} ${session.title}`,
    formatDay(workout.startedAt),
    info.join(' · '),
    ...(lines.length ? ['', ...lines] : []),
  ].join('\n')
}
