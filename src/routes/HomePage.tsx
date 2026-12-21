import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PROGRAM, getSession, totalSets } from '../data/program'
import { countThisWeek, nextSessionId, programWeek, startOfWeek } from '../lib/schedule'
import { Card, ProgressBar, primaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'

const WEEKLY_SESSIONS = 4
const WEEKLY_KORE = 2

export function HomePage() {
  const data = useLiveQuery(async () => {
    const workouts = await db.workouts.orderBy('startedAt').toArray()
    const kore = await db.kore.toArray()
    return { workouts, kore, active: workouts.find((w) => !w.endedAt) }
  })

  if (!data) return <DumbbellLoader />

  const done = data.workouts.filter((w) => w.endedAt)
  const last = done.at(-1)
  const next = getSession(data.active?.sessionId ?? nextSessionId(last?.sessionId))
  const weekStart = startOfWeek(new Date()).getTime()
  const doneThisWeek = new Set(done.filter((w) => w.startedAt >= weekStart).map((w) => w.sessionId))
  const sessionsThisWeek = countThisWeek(done.map((w) => w.startedAt))
  const koreThisWeek = countThisWeek(data.kore.map((k) => k.date))
  const week = programWeek(data.workouts[0]?.startedAt)
  const progress =
    (Math.min(sessionsThisWeek, WEEKLY_SESSIONS) + Math.min(koreThisWeek, WEEKLY_KORE)) /
    (WEEKLY_SESSIONS + WEEKLY_KORE)

  return (
    <div className="flex flex-col gap-5 px-5 pt-6 pb-6">
      <header className="border-line flex items-center justify-between border-b-4 pb-3">
        <h1 className="text-xl">Baddie Program 💅</h1>
        <span className="border-line bg-surface rounded-full border-2 px-2 py-1 text-xs font-bold">
          Semaine {week}/12
        </span>
      </header>

      <Card hero className="flex flex-col gap-2.5">
        <p className="text-xs font-bold tracking-widest uppercase">Prochaine séance</p>
        <h2 className="text-[22px] leading-tight">
          Séance {next.id} {next.emoji}
          <br />
          {next.title}
        </h2>
        <p className="text-[13px]">
          {next.exercises.length} exercices · {totalSets(next)} séries · ~1h25 avec cardio
        </p>
        <Link to="/seance" search={{ s: next.id }} className={`${primaryButton} mt-1.5`}>
          {data.active ? 'Reprendre ma séance ▶️' : 'C’est parti 💪'}
        </Link>
      </Card>

      <section className="flex flex-col gap-2">
        <p className="text-[13px] font-black">Cette semaine 🔥</p>
        <ProgressBar value={progress} label="Progression de la semaine" />
        <p className="text-xs">
          {Math.min(sessionsThisWeek, WEEKLY_SESSIONS)} séance{sessionsThisWeek > 1 ? 's' : ''} sur{' '}
          {WEEKLY_SESSIONS} · Kore {Math.min(koreThisWeek, WEEKLY_KORE)} sur {WEEKLY_KORE}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-[13px] font-black">Mes séances</p>
        <div className="grid grid-cols-2 gap-2.5">
          {PROGRAM.map((s) => {
            const isNext = s.id === next.id
            const isDone = doneThisWeek.has(s.id)
            return (
              <Link
                key={s.id}
                to="/seance"
                search={{ s: s.id }}
                className={`border-line rounded-card border-2 p-2.5 text-xs ${
                  isNext ? 'bg-lilac text-on-accent' : 'bg-surface'
                } ${isDone ? 'opacity-75' : ''}`}
              >
                <strong className="text-sm">
                  S{s.id} {s.emoji} {isDone ? '✅' : isNext ? '←' : ''}
                </strong>
                <br />
                {s.shortTitle}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => db.kore.add({ date: Date.now() })}
            className="border-line rounded-card border-2 border-dashed p-2.5 text-left text-xs"
          >
            <strong className="text-sm">+ Kore 🧘‍♀️</strong>
            <br />
            J’ai fait mon Lagree
          </button>
        </div>
      </section>
    </div>
  )
}
