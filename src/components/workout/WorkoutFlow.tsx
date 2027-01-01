import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Workout } from '../../db/db'
import { workoutSession } from '../../data/alternatives'
import { cancelWorkout } from '../../db/workouts'
import { useNow, useWakeLock } from '../../lib/hooks'
import {
  formatSetResult,
  countSets,
  isExerciseDone,
  lastPerformance,
  nextIncompleteExercise,
  suggestSet,
} from '../../lib/workout'
import { DumbbellLoader } from '../DumbbellLoader'
import { CardioStep } from './CardioStep'
import { ExerciseStep } from './ExerciseStep'
import { RestStep } from './RestStep'
import { WarmupStep } from './WarmupStep'

/** Déroulé de la séance en cours : échauffement → exercices (+ récup) → cardio. */
export function WorkoutFlow({ workout }: { workout: Workout }) {
  useWakeLock(true)
  const now = useNow(1000)
  const session = workoutSession(workout)
  const data = useLiveQuery(async () => {
    const sets = await db.sets
      .where('workoutId')
      .equals(workout.id as number)
      .sortBy('doneAt')
    const ids = session.exercises.map((e) => e.id)
    const history = await db.sets.where('exerciseId').anyOf(ids).toArray()
    const settings = await db.machineSettings.bulkGet(ids)
    return { sets, history, settings }
  }, [workout.id, workout.swaps])

  if (!data) return <DumbbellLoader />

  const counts = countSets(data.sets)
  const exercise =
    session.exercises.find((e) => e.id === workout.currentExerciseId) ??
    nextIncompleteExercise(session, counts) ??
    session.exercises[0]!
  const lastFor = (id: string) =>
    lastPerformance(
      data.history.filter((s) => s.exerciseId === id),
      workout.id,
    )
  const settingFor = (id: string) =>
    data.settings[session.exercises.findIndex((e) => e.id === id)] ?? undefined

  let screen
  if (workout.phase === 'warmup') {
    screen = <WarmupStep workout={workout} />
  } else if (workout.phase === 'cardio' || session.exercises.length === 0) {
    screen = <CardioStep workout={workout} />
  } else if (workout.restUntil && workout.restUntil > now) {
    const done = data.sets.filter((s) => s.exerciseId === exercise.id)
    const next = suggestSet(
      exercise,
      done,
      lastFor(exercise.id),
      settingFor(exercise.id)?.currentWeightKg,
      settingFor(exercise.id)?.availableWeights,
    )
    const nextSet = Math.min(done.length + 1, exercise.sets)
    const suggestion = `${formatSetResult(exercise, next)}${
      nextSet === exercise.sets ? ' · dernière série, tu gères 🔥' : ''
    }`
    screen = (
      <RestStep
        workout={workout}
        next={exercise}
        nextSetNumber={nextSet}
        suggestion={suggestion}
        setting={settingFor(exercise.id)}
        choices={session.exercises.filter((e) => !isExerciseDone(e, counts))}
      />
    )
  } else {
    screen = (
      <ExerciseStep
        workout={workout}
        exercise={exercise}
        sets={data.sets}
        counts={counts}
        last={lastFor(exercise.id)}
        setting={settingFor(exercise.id)}
      />
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-5 pt-6 pb-[max(24px,env(safe-area-inset-bottom))] lg:mx-auto lg:w-full lg:max-w-2xl">
      {screen}
      <CancelButton workoutId={workout.id as number} />
    </div>
  )
}

function CancelButton({ workoutId }: { workoutId: number }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="mt-2 text-xs underline opacity-70"
      >
        Abandonner la séance
      </button>
    )
  }
  return (
    <div className="border-line rounded-card bg-surface flex flex-col gap-2 border-2 p-3 text-center text-xs">
      <p className="font-bold">Abandonner ? Les séries de cette séance seront supprimées.</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="border-line rounded-button border-2 py-2 font-bold"
        >
          Non, je continue
        </button>
        <button
          type="button"
          onClick={() => cancelWorkout(workoutId)}
          className="border-line rounded-button bg-primary text-on-accent border-2 py-2 font-black"
        >
          Oui, abandonner
        </button>
      </div>
    </div>
  )
}
