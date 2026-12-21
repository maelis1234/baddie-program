import { Link, getRouteApi } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PROGRAM, getSession } from '../data/program'
import { nextSessionId } from '../lib/schedule'
import { useState } from 'react'
import { Card, PrimaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { WorkoutFlow } from '../components/workout/WorkoutFlow'
import { getActiveWorkout, startWorkout } from '../db/workouts'

function reps(min: number, max: number) {
  return min === max ? `${min}` : `${min}–${max}`
}

const route = getRouteApi('/seance')

export function SeancePage() {
  const { s: chosen } = route.useSearch()
  const [testChoice, setTestChoice] = useState<boolean>()
  const last = useLiveQuery(async () => {
    const done = await db.workouts
      .orderBy('startedAt')
      .filter((w) => !!w.endedAt)
      .last()
    const count = await db.workouts.filter((w) => !!w.endedAt).count()
    return { sessionId: done?.sessionId, count, active: await getActiveWorkout() }
  })

  if (!last) return <DumbbellLoader />
  if (last.active) return <WorkoutFlow workout={last.active} />
  // Par défaut, les 4 premières séances sont en semaine test.
  const isTest = testChoice ?? last.count < 4
  const suggested = nextSessionId(last.sessionId)
  const session = getSession(chosen ?? suggested)

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <nav aria-label="Choisir une séance" className="grid grid-cols-4 gap-2">
        {PROGRAM.map((s) => (
          <Link
            key={s.id}
            to="/seance"
            search={{ s: s.id }}
            aria-current={s.id === session.id ? 'page' : undefined}
            className={`border-line rounded-full border-2 py-1.5 text-center text-xs font-bold ${
              s.id === session.id ? 'bg-primary text-on-accent font-black' : 'bg-surface'
            }`}
          >
            S{s.id} {s.emoji}
          </Link>
        ))}
      </nav>
      <header>
        <p className="text-xs font-bold">
          Séance {session.id} {session.emoji}
        </p>
        <h1 className="text-xl">{session.title}</h1>
      </header>

      <label className="border-line bg-surface rounded-card flex cursor-pointer items-center gap-3 border-2 px-3 py-2.5 text-sm">
        <input
          type="checkbox"
          className="accent-primary size-5"
          checked={isTest}
          onChange={(e) => setTestChoice(e.target.checked)}
        />
        <span>
          <span className="font-black">Semaine test 🔎</span>
          <span className="block text-xs">
            Pour trouver tes charges de départ, essai par essai.
          </span>
        </span>
      </label>

      <PrimaryButton onClick={() => startWorkout(session.id, isTest)}>
        Commencer la séance 💪
      </PrimaryButton>

      <Card hero>
        <ol className="divide-line flex flex-col divide-y-2">
          {session.exercises.map((ex) => (
            <li key={ex.id} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
              <span className="font-bold">{ex.name}</span>
              <span className="shrink-0 text-xs">
                {ex.sets} × {reps(ex.repsMin, ex.repsMax)}
                {ex.perSide ? ' /côté' : ''} · {ex.restSec}s
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <p className="text-[13px] font-black">Cardio 🔥</p>
        <p className="mt-1 text-xs">
          {session.cardio
            .map((c) => `${c.minutes} min de ${c.label.toLowerCase()}`)
            .join(', puis ')}
        </p>
      </Card>
    </div>
  )
}
