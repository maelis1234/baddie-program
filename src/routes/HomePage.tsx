import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PROGRAM, getSession, lightSession, totalSets } from '../data/program'
import {
  countThisWeek,
  isLightWeek,
  nextSessionId,
  programWeek,
  startOfWeek,
} from '../lib/schedule'
import { LightWeekNote } from './SeancePage'
import { Card, ProgressBar, primaryButton, secondaryButton } from '../components/ui'
import { CloudChoiceBanner } from '../components/CloudCard'
import { ConsistencyCalendar } from '../components/ConsistencyCalendar'
import { DumbbellLoader } from '../components/DumbbellLoader'

const WEEKLY_SESSIONS = 4

export function HomePage() {
  const data = useLiveQuery(async () => {
    const workouts = await db.workouts.orderBy('startedAt').toArray()
    const kore = await db.kore.toArray()
    return { workouts, kore, active: workouts.find((w) => !w.endedAt) }
  })
  // Le dernier cours Kore ajouté, annulable pendant quelques secondes.
  const [justAdded, setJustAdded] = useState<number>()
  const [now] = useState(() => Date.now())
  useEffect(() => {
    if (justAdded === undefined) return
    const t = setTimeout(() => setJustAdded(undefined), 8000)
    return () => clearTimeout(t)
  }, [justAdded])

  if (!data) return <DumbbellLoader />

  const done = data.workouts.filter((w) => w.endedAt)
  const week = programWeek(data.workouts[0]?.startedAt)
  const light = data.active ? !!data.active.light : isLightWeek(week)
  const weekStart = startOfWeek(new Date()).getTime()
  const doneThisWeek = new Set(done.filter((w) => w.startedAt >= weekStart).map((w) => w.sessionId))
  const nextBase = getSession(data.active?.sessionId ?? nextSessionId(doneThisWeek))
  const next = light ? lightSession(nextBase) : nextBase
  const sessionsThisWeek = countThisWeek(done.map((w) => w.startedAt))
  const koreThisWeek = countThisWeek(data.kore.map((k) => k.date))
  const progress = Math.min(sessionsThisWeek, WEEKLY_SESSIONS) / WEEKLY_SESSIONS

  return (
    <div className="flex flex-col gap-5 px-5 pt-6 pb-6">
      <header className="border-line flex items-center justify-between border-b-4 pb-3">
        <h1 className="text-xl lg:text-3xl">
          <span className="lg:hidden">Baddie Program 💅</span>
          <span className="hidden lg:inline">Ma semaine 💅</span>
        </h1>
        <span className="border-line bg-surface rounded-full border-2 px-2 py-1 text-xs font-bold">
          Semaine {week}/12
        </span>
      </header>

      <CloudChoiceBanner />

      {light && <LightWeekNote />}

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-7">
        <Card hero className="flex flex-col gap-2.5 lg:gap-4 lg:p-7!">
          <p className="text-xs font-bold tracking-widest uppercase">Prochaine séance</p>
          <h2 className="text-[1.375rem] leading-tight lg:text-4xl">
            Séance {next.id} {next.emoji}
            <br />
            {next.title}
          </h2>
          <p className="text-[0.8125rem]">
            {next.exercises.length > 0
              ? `${next.exercises.length} exercices · ${totalSets(next)} séries · ~${light ? '45 min' : next.duration} avec cardio`
              : `${next.cardio.reduce((sum, c) => sum + c.minutes, 0)} min de cardio`}
          </p>
          <Link to="/seance" search={{ s: next.id }} className={`${primaryButton} mt-1.5`}>
            {data.active ? 'Reprendre ma séance ▶️' : 'C’est parti 💪'}
          </Link>
        </Card>

        <div className="flex flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <section className="flex flex-col gap-2">
            <p className="text-[0.8125rem] font-black">Cette semaine 🔥</p>
            <ProgressBar value={progress} label="Progression de la semaine" />
            <p className="text-xs">
              {Math.min(sessionsThisWeek, WEEKLY_SESSIONS)} séance{sessionsThisWeek > 1 ? 's' : ''}{' '}
              sur {WEEKLY_SESSIONS}
            </p>
          </section>
          <div className="hidden lg:block">
            <ConsistencyCalendar workouts={data.workouts} kore={data.kore} now={now} />
          </div>
          <Link to="/progres/historique" className={`${secondaryButton} hidden lg:block`}>
            Voir mon historique 📅
          </Link>
        </div>

        <section className="flex flex-col gap-2">
          <p className="text-[0.8125rem] font-black">Mes séances</p>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-3.5">
            {PROGRAM.map((s) => {
              const isNext = s.id === next.id
              const isDone = doneThisWeek.has(s.id)
              return (
                <Link
                  key={s.id}
                  to="/seance"
                  search={{ s: s.id }}
                  className={`border-line rounded-card border-2 p-2.5 text-xs transition hover:-translate-y-0.5 lg:p-4 ${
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
              onClick={async () => setJustAdded(await db.kore.add({ date: Date.now() }))}
              aria-label={
                koreThisWeek > 0
                  ? `Kore : ${koreThisWeek} cours cette semaine. Ajouter un cours`
                  : 'Kore : noter mon cours de Lagree'
              }
              className={`border-line rounded-card relative border-2 p-2.5 text-left text-xs transition hover:-translate-y-0.5 lg:p-4 ${
                koreThisWeek > 0 ? 'bg-primary-light text-on-accent' : 'border-dashed'
              }`}
            >
              <strong className="text-sm">{koreThisWeek > 0 ? 'Kore 🧘‍♀️ ✅' : '+ Kore 🧘‍♀️'}</strong>
              <br />
              {koreThisWeek > 0 ? 'Fait cette semaine' : 'Tu l’as ✨'}
              {koreThisWeek > 1 && (
                <span className="border-line bg-primary text-on-accent absolute -top-2.5 -right-2.5 rounded-full border-2 px-2 py-0.5 text-xs font-black">
                  ×{koreThisWeek}
                </span>
              )}
            </button>
          </div>
          {justAdded !== undefined && (
            <p role="status" className="mt-2 text-xs">
              Cours Kore ajouté ✨{' '}
              <button
                type="button"
                onClick={() => {
                  void db.kore.delete(justAdded)
                  setJustAdded(undefined)
                }}
                className="font-bold underline underline-offset-2"
              >
                Annuler
              </button>
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
