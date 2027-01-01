import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ConsistencyCalendar } from '../components/ConsistencyCalendar'
import { db } from '../db/db'
import { PROGRAM, uniqueExercises } from '../data/program'
import { allAlternatives } from '../data/alternatives'
import { programWeek } from '../lib/schedule'
import { formatNumber, formatShortDate } from '../lib/measures'
import { bestPerWorkout, formatMinutes, latestRecords, totalGain, unitOf } from '../lib/progress'
import { Card, primaryButton, secondaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { MeasureChart } from '../components/MeasureChart'
import { Sparkline } from '../components/Sparkline'

const PROGRAM_EXERCISES = uniqueExercises()
// Les remplacements sont suivis à part, rangés sous la séance de l'exercice remplacé.
const EXERCISES = [
  ...PROGRAM_EXERCISES,
  ...allAlternatives().map((a) => ({
    ...a,
    sessions: PROGRAM_EXERCISES.find((e) => e.id === a.replaces[0])?.sessions ?? [],
  })),
]

export function ProgresPage() {
  const data = useLiveQuery(async () => {
    const [workouts, sets, kore] = await Promise.all([
      db.workouts.orderBy('startedAt').toArray(),
      db.sets.toArray(),
      db.kore.toArray(),
    ])
    return { workouts, sets, kore }
  })
  const [openId, setOpenId] = useState<string>()
  const [now] = useState(() => Date.now())

  if (!data) return <DumbbellLoader />

  const done = data.workouts.filter((w) => w.endedAt)
  const doneIds = new Set(done.map((w) => w.id))
  // Seules les séances terminées comptent (pas la séance en cours).
  const sets = data.sets.filter((s) => doneIds.has(s.workoutId))
  const withHistory = EXERCISES.filter((e) => sets.some((s) => s.exerciseId === e.id))
  const cardio = done.reduce((n, w) => n + (w.cardioMinutes ?? 0), 0)
  const week = programWeek(data.workouts[0]?.startedAt)
  const historyLink = (
    <Link to="/progres/historique" className={secondaryButton}>
      Voir l’historique des séances 📅
    </Link>
  )

  const header = (
    <header className="border-line border-b-4 pb-3">
      <h1 className="text-xl lg:text-3xl">Mes progrès 📈</h1>
      <p className="mt-1 text-xs">
        Semaine {week} sur 12 · {done.length} séance{done.length > 1 ? 's' : ''} faite
        {done.length > 1 ? 's' : ''}
      </p>
    </header>
  )

  if (withHistory.length === 0) {
    return (
      <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
        {header}
        {historyLink}
        <Card hero>
          <p className="text-sm">
            Tes progrès apparaîtront ici après ta première séance : charges, records et cardio 🔥
          </p>
        </Card>
        <Link to="/seance" className={primaryButton}>
          Commencer une séance 💪
        </Link>
      </div>
    )
  }

  const records = latestRecords(EXERCISES, sets)
  // Chaque exercice est rangé sous la première séance où il apparaît.
  const groups = PROGRAM.map((session) => ({
    id: session.id,
    emoji: session.emoji,
    title: session.title,
    exercises: withHistory.filter((e) => e.sessions[0] === session.id),
  })).filter((g) => g.exercises.length > 0)
  const nameOf = (id: string) => EXERCISES.find((e) => e.id === id)

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      {header}

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-6">
        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
          {historyLink}

          <ConsistencyCalendar workouts={data.workouts} kore={data.kore} now={now} />

          <h2 className="-mb-2 text-sm">Depuis le début ✨</h2>
          <div className="grid grid-cols-3 gap-2">
            {[
              [String(done.length), done.length > 1 ? 'séances' : 'séance'],
              [formatMinutes(cardio), 'de cardio'],
              [String(data.kore.length), 'cours Kore'],
            ].map(([value, label]) => (
              <Card key={label} className="flex flex-col items-center px-2 py-3 text-center">
                <span className="font-display text-xl font-black">{value}</span>
                <span className="text-[0.6875rem] font-bold">{label}</span>
              </Card>
            ))}
          </div>
        </div>

        <section className="flex flex-col gap-2 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <h2 className="text-sm lg:text-lg">Mes exercices 💪</h2>
          <p className="-mt-1 text-[0.6875rem]">Touche un exercice pour voir sa courbe en grand.</p>
          {groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-2">
              <h3 className="mt-1 text-xs font-bold">
                Séance {group.id} {group.emoji} {group.title}
              </h3>
              <ul className="flex flex-col gap-2 lg:grid lg:grid-flow-dense lg:grid-cols-2 lg:gap-3">
                {group.exercises.map((e) => {
                  const unit = unitOf(e)
                  const points = bestPerWorkout(e, sets)
                  const gain = totalGain(e, sets)
                  const open = openId === e.id
                  return (
                    <li
                      key={e.id}
                      className={`border-line bg-surface rounded-card border-2 ${open ? 'lg:col-span-2' : ''}`}
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenId(open ? undefined : e.id)}
                        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${open ? '' : 'lg:h-full'}`}
                      >
                        <span className="min-w-0 flex-1">
                          <strong className="block text-sm leading-tight">{e.name}</strong>
                          <span className="text-xs">
                            {gain ? `${formatNumber(gain.best)} ${unit}` : '—'}
                            {gain && gain.gain > 0 && (
                              <span className="font-black">
                                {' '}
                                · +{formatNumber(gain.gain)} {unit} 🔥
                              </span>
                            )}
                          </span>
                        </span>
                        <Sparkline values={points.map((p) => p.value)} />
                      </button>
                      {open && (
                        <div className="border-line flex flex-col gap-2 border-t-2 px-3 py-3">
                          <MeasureChart
                            points={points}
                            unit={unit}
                            label={e.name}
                            emptyText="Le graphique apparaîtra après ta 2e séance avec cet exercice ✨"
                          />
                          <p className="text-xs">
                            Record :{' '}
                            <strong>{gain ? `${formatNumber(gain.best)} ${unit}` : '—'}</strong>
                            {gain && points.length > 1
                              ? ` · départ ${formatNumber(gain.first)} ${unit}`
                              : ''}
                          </p>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-2 lg:col-start-2 lg:row-start-2">
          <h2 className="text-sm">Records récents 🏆</h2>
          {records.length === 0 ? (
            <p className="text-xs">Ton premier record arrive bientôt, continue comme ça 💖</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {records.map((r) => {
                const ex = nameOf(r.exerciseId)
                const u = ex ? unitOf(ex) : ''
                return (
                  <li
                    key={r.exerciseId}
                    className="border-line bg-surface rounded-card flex items-center justify-between gap-3 border-2 px-3 py-2 text-xs"
                  >
                    <span>
                      <strong className="text-sm">{ex?.name}</strong>
                      <br />
                      {formatShortDate(r.date)} · +{formatNumber(r.gain)} {u}
                    </span>
                    <strong className="shrink-0 text-sm">
                      {formatNumber(r.value)} {u}
                    </strong>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
