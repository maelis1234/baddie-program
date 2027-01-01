import { Link, getRouteApi } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { workoutSession } from '../data/alternatives'
import { describeCardio } from '../lib/cardio'
import { findRecords, formatDuration, formatKg } from '../lib/workout'
import { Card, primaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { CopyRecapButton } from '../components/CopyRecapButton'
import { EffortPicker } from '../components/workout/EffortPicker'

const route = getRouteApi('/fin')

export function FinPage() {
  const { w } = route.useSearch()
  const data = useLiveQuery(async () => {
    const workout = w
      ? await db.workouts.get(w)
      : await db.workouts
          .orderBy('startedAt')
          .filter((x) => !!x.endedAt)
          .last()
    if (!workout) return { workout: undefined, sets: [], previous: [] }
    const sets = await db.sets
      .where('workoutId')
      .equals(workout.id as number)
      .toArray()
    const ids = [...new Set(sets.map((s) => s.exerciseId))]
    const previous = (await db.sets.where('exerciseId').anyOf(ids).toArray()).filter(
      (s) => s.workoutId !== workout.id && s.doneAt < workout.startedAt,
    )
    return { workout, sets, previous }
  }, [w])

  if (!data) return <DumbbellLoader />
  const { workout, sets, previous } = data
  if (!workout?.endedAt) {
    return (
      <div className="flex flex-col gap-4 px-5 pt-10 lg:mx-auto lg:w-full lg:max-w-2xl">
        <p className="text-center">Pas de séance terminée à afficher 🎀</p>
        <Link to="/" className={primaryButton}>
          Retour à l’accueil 🏠
        </Link>
      </div>
    )
  }

  const session = workoutSession(workout)
  const nameOf = (id: string) => session.exercises.find((e) => e.id === id)?.name ?? id
  const records = findRecords(sets, previous)
  return (
    <div className="flex flex-col gap-4 px-5 pt-8 pb-6 lg:mx-auto lg:w-full lg:max-w-2xl">
      <div className="flex flex-col items-center gap-2 text-center">
        <span aria-hidden className="animate-lift text-6xl">
          🎉
        </span>
        <h1 className="text-2xl">T’as dead ça ma star ⭐</h1>
        <p className="text-sm font-bold">
          Séance {session.id} {session.emoji} {session.title}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          [formatDuration(workout.endedAt - workout.startedAt), 'durée'],
          [String(sets.length), 'séries'],
          [`${workout.cardioMinutes ?? 0}'`, 'cardio'],
        ].map(([value, label]) => (
          <Card key={label} className="flex flex-col items-center px-2 py-3">
            <span className="font-display text-xl font-black">{value}</span>
            <span className="text-[0.6875rem] font-bold">{label}</span>
          </Card>
        ))}
      </div>

      {records.length > 0 && (
        <Card hero>
          <p className="text-[0.8125rem] font-black">Nouveau record 🏆</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {records.map((r) => (
              <li key={r.exerciseId}>
                <span className="font-black">
                  {nameOf(r.exerciseId)} : {formatKg(r.weightKg)}
                </span>
                <span className="block text-xs">
                  +{formatKg(r.gainKg)} par rapport à ton meilleur
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {describeCardio(workout).map((line) => (
        <p key={line} className="text-center text-xs font-bold">
          🔥 {line}
        </p>
      ))}

      <EffortPicker workout={workout} />

      <CopyRecapButton workout={workout} sets={sets} />

      <Link to="/" className={primaryButton}>
        Retour à l’accueil 🏠
      </Link>
    </div>
  )
}
