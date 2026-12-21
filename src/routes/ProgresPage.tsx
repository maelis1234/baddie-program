import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { uniqueExercises } from '../data/program'
import { programWeek } from '../lib/schedule'
import { formatNumber, formatShortDate } from '../lib/measures'
import { bestPerWorkout, formatMinutes, latestRecords, totalGain, unitOf } from '../lib/progress'
import { Card, primaryButton, secondaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { MeasureChart } from '../components/MeasureChart'

const EXERCISES = uniqueExercises()

export function ProgresPage() {
  const data = useLiveQuery(async () => {
    const [workouts, sets, kore] = await Promise.all([
      db.workouts.orderBy('startedAt').toArray(),
      db.sets.toArray(),
      db.kore.count(),
    ])
    return { workouts, sets, kore }
  })
  const [chosen, setChosen] = useState<string>()

  if (!data) return <DumbbellLoader />

  const done = data.workouts.filter((w) => w.endedAt)
  const doneIds = new Set(done.map((w) => w.id))
  // Seules les séances terminées comptent (pas la séance en cours).
  const sets = data.sets.filter((s) => doneIds.has(s.workoutId))
  const withHistory = EXERCISES.filter((e) => sets.some((s) => s.exerciseId === e.id))
  const cardio = done.reduce((n, w) => n + (w.cardioMinutes ?? 0), 0)
  const week = programWeek(data.workouts[0]?.startedAt)

  const header = (
    <header className="border-line border-b-4 pb-3">
      <h1 className="text-xl">Mes progrès 📈</h1>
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

  const exercise = withHistory.find((e) => e.id === chosen) ?? withHistory[0]!
  const unit = unitOf(exercise)
  const gain = totalGain(exercise, sets)
  const points = bestPerWorkout(exercise, sets)
  const records = latestRecords(EXERCISES, sets)
  const nameOf = (id: string) => EXERCISES.find((e) => e.id === id)

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      {header}

      <nav
        aria-label="Choisir un exercice"
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5"
      >
        {withHistory.map((e) => {
          const active = e.id === exercise.id
          return (
            <button
              key={e.id}
              type="button"
              aria-pressed={active}
              onClick={() => setChosen(e.id)}
              className={`border-line shrink-0 rounded-full border-2 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${
                active ? 'bg-primary text-on-accent font-black' : 'bg-surface'
              }`}
            >
              {e.name}
            </button>
          )
        })}
      </nav>

      <Card hero className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg leading-tight">{exercise.name}</h2>
          {gain && gain.gain > 0 && (
            <span className="border-line bg-lilac text-on-accent shrink-0 rounded-full border-2 px-2 py-0.5 text-xs font-black">
              +{formatNumber(gain.gain)} {unit} 🔥
            </span>
          )}
        </div>
        <MeasureChart
          points={points}
          unit={unit}
          label={exercise.name}
          emptyText="Le graphique apparaîtra après ta 2e séance avec cet exercice ✨"
        />
        <p className="text-xs">
          Record : <strong>{gain ? `${formatNumber(gain.best)} ${unit}` : '—'}</strong>
          {gain && points.length > 1 ? ` · départ ${formatNumber(gain.first)} ${unit}` : ''}
        </p>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        {[
          [String(done.length), done.length > 1 ? 'séances' : 'séance'],
          [formatMinutes(cardio), 'de cardio'],
          [String(data.kore), 'cours Kore'],
        ].map(([value, label]) => (
          <Card key={label} className="flex flex-col items-center px-2 py-3 text-center">
            <span className="font-display text-xl font-black">{value}</span>
            <span className="text-[11px] font-bold">{label}</span>
          </Card>
        ))}
      </div>

      <Link to="/progres/historique" className={secondaryButton}>
        Voir l’historique des séances 📅
      </Link>

      <section className="flex flex-col gap-2">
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
  )
}
