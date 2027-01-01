import type { SetLog, Workout } from '../db/db'
import { allAlternatives, workoutSession } from '../data/alternatives'
import type { Exercise } from '../data/types'
import { effortLabel } from './effort'
import { formatDay, setsByExercise, summarizeSets } from './history'
import { formatDuration, repsLabel } from './workout'

/** Les séries d'exercices qui ne sont plus dans le programme, pour ne rien oublier dans le récap. */
function otherExercises(workout: Workout, sets: SetLog[]) {
  const known = new Set(workoutSession(workout).exercises.map((e) => e.id))
  const ids = [...new Set(sets.map((s) => s.exerciseId))].filter((id) => !known.has(id))
  const alternatives = allAlternatives()
  return ids.map((id) => ({
    exercise: alternatives.find((e) => e.id === id) ?? ({ id, name: id } as Exercise),
    sets: sets.filter((s) => s.exerciseId === id).sort((a, b) => a.setIndex - b.setIndex),
  }))
}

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
  ]
  return [
    `Baddie Program · Séance ${session.id} ${session.emoji} ${session.title}`,
    formatDay(workout.startedAt),
    info.join(' · '),
    ...(lines.length ? ['', ...lines] : []),
  ].join('\n')
}
