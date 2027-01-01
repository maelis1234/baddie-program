import { Link, getRouteApi } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PROGRAM, getSession, lightSession } from '../data/program'
import { isLightWeek, nextSessionId, programWeek, startOfWeek } from '../lib/schedule'
import { Card, PrimaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { SessionMuscles } from '../components/SessionMuscles'
import { WorkoutFlow } from '../components/workout/WorkoutFlow'
import { getActiveWorkout, startWorkout } from '../db/workouts'

function reps(min: number, max: number) {
  return min === max ? `${min}` : `${min}–${max}`
}

const route = getRouteApi('/seance')

export function SeancePage() {
  const { s: chosen } = route.useSearch()
  const last = useLiveQuery(async () => {
    const weekStart = startOfWeek(new Date()).getTime()
    const doneThisWeek = await db.workouts
      .where('startedAt')
      .aboveOrEqual(weekStart)
      .filter((w) => !!w.endedAt)
      .toArray()
    const first = await db.workouts.orderBy('startedAt').first()
    return {
      doneThisWeek: doneThisWeek.map((w) => w.sessionId),
      active: await getActiveWorkout(),
      light: isLightWeek(programWeek(first?.startedAt)),
    }
  })

  if (!last) return <DumbbellLoader />
  if (last.active) return <WorkoutFlow workout={last.active} />
  const suggested = nextSessionId(last.doneThisWeek)
  const base = getSession(chosen ?? suggested)
  const session = last.light ? lightSession(base) : base

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start lg:gap-x-8">
      <div className="flex flex-col gap-4 lg:gap-5">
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
          <h1 className="text-xl lg:text-3xl">{session.title}</h1>
        </header>

        {last.light && <LightWeekNote />}

        <PrimaryButton onClick={() => startWorkout(session.id)}>
          Commencer la séance 💪
        </PrimaryButton>

        {session.exercises.length > 0 && <SessionMuscles session={session} />}
      </div>

      <div className="flex flex-col gap-4 lg:gap-6">
        {session.exercises.length > 0 && (
          <Card hero className="lg:p-6!">
            {session.exercises.some((e) => e.superset) && (
              <p className="mb-1 text-[0.6875rem]">
                🔗 = superset : les deux exercices s’enchaînent sans pause.
              </p>
            )}
            <ol className="divide-line flex flex-col divide-y-2">
              {session.exercises.map((ex) => (
                <li
                  key={ex.id}
                  className="flex items-baseline justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="font-bold">
                    {ex.superset && (
                      <span aria-label="En superset" className="mr-1">
                        🔗
                      </span>
                    )}
                    {ex.name}
                  </span>
                  <span className="shrink-0 text-xs">
                    {ex.sets} × {reps(ex.repsMin, ex.repsMax)}
                    {ex.timed ? ' s' : ''}
                    {ex.perSide ? ' /côté' : ''} ·{' '}
                    {ex.superset === 'a' ? 'sans pause' : `récup ${ex.restSec} s`}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        )}

        <Card>
          <p className="text-[0.8125rem] font-black">Cardio 🔥</p>
          <p className="mt-1 text-xs">
            {session.cardio
              .map((c) => `${c.minutes} min de ${c.label.toLowerCase()}`)
              .join(', puis ')}
            , ou une autre machine au choix
          </p>
        </Card>
      </div>
    </div>
  )
}

export function LightWeekNote() {
  return (
    <p className="border-line bg-lilac rounded-card border-2 px-3 py-2 text-xs">
      🌿 <span className="font-black">Semaine légère</span> : la moitié des séries, avec tes charges
      habituelles. Tes muscles récupèrent pour repartir plus forts la semaine prochaine.
    </p>
  )
}
