import { Link, getRouteApi } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { getSession } from '../data/program'
import { findRecords, formatDuration, formatKg, formatSetResult } from '../lib/workout'
import { Card, primaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'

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
      <div className="flex flex-col gap-4 px-5 pt-10">
        <p className="text-center">Pas de séance terminée à afficher 🎀</p>
        <Link to="/" className={primaryButton}>
          Retour à l’accueil 🏠
        </Link>
      </div>
    )
  }

  const session = getSession(workout.sessionId)
  const nameOf = (id: string) => session.exercises.find((e) => e.id === id)?.name ?? id
  const records = workout.isTest ? [] : findRecords(sets, previous)
  const kept = workout.testKept ?? []
  const keptLabel = (id: string) => {
    const ex = session.exercises.find((e) => e.id === id)
    const set = sets.filter((s) => s.exerciseId === id).at(-1)
    if (!ex || !set) return '—'
    return ex.bodyweight ? formatSetResult(ex, set) : formatKg(set.weightKg)
  }

  return (
    <div className="flex flex-col gap-4 px-5 pt-8 pb-6">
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
          [String(sets.length), workout.isTest ? 'essais' : 'séries'],
          [`${workout.cardioMinutes ?? 0}'`, 'cardio'],
        ].map(([value, label]) => (
          <Card key={label} className="flex flex-col items-center px-2 py-3">
            <span className="font-display text-xl font-black">{value}</span>
            <span className="text-[11px] font-bold">{label}</span>
          </Card>
        ))}
      </div>

      {workout.isTest && kept.length > 0 && (
        <Card hero>
          <p className="text-[13px] font-black">Tes charges de départ 🎯</p>
          <ul className="divide-line mt-2 flex flex-col divide-y-2 text-sm">
            {kept.map((id) => (
              <li key={id} className="flex justify-between py-1.5">
                <span>{nameOf(id)}</span>
                <span className="font-black">{keptLabel(id)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {records.length > 0 && (
        <Card hero>
          <p className="text-[13px] font-black">Nouveau record 🏆</p>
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

      <Link to="/" className={primaryButton}>
        Retour à l’accueil 🏠
      </Link>
    </div>
  )
}
