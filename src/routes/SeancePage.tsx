import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { getSession } from '../data/program'
import { nextSessionId } from '../lib/schedule'
import { Card, Tip } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'

function reps(min: number, max: number) {
  return min === max ? `${min}` : `${min}–${max}`
}

export function SeancePage() {
  const last = useLiveQuery(async () => {
    const done = await db.workouts
      .orderBy('startedAt')
      .filter((w) => !!w.endedAt)
      .last()
    return { sessionId: done?.sessionId }
  })

  if (!last) return <DumbbellLoader />
  const session = getSession(nextSessionId(last.sessionId))

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <header>
        <p className="text-xs font-bold">
          Séance {session.id} {session.emoji}
        </p>
        <h1 className="text-xl">{session.title}</h1>
      </header>

      <Tip>
        🎀 Le suivi série par série (charges, minuteur de repos) arrive dans la prochaine étape.
      </Tip>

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
