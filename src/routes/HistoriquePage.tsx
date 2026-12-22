import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { getSession } from '../data/program'
import {
  buildHistory,
  formatDay,
  formatWeek,
  groupByWeek,
  setsByExercise,
  summarizeSets,
} from '../lib/history'
import { formatDuration } from '../lib/workout'
import { effortLabel } from '../lib/effort'
import { Card, primaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'

export function HistoriquePage() {
  const data = useLiveQuery(async () => {
    const [workouts, sets, kore] = await Promise.all([
      db.workouts.toArray(),
      db.sets.toArray(),
      db.kore.toArray(),
    ])
    return buildHistory(workouts, sets, kore)
  })
  const [removingKore, setRemovingKore] = useState<number>()
  const [openId, setOpenId] = useState<number>()

  if (!data) return <DumbbellLoader />
  const groups = groupByWeek(data)
  const seances = data.filter((e) => e.kind === 'seance').length
  const kore = data.length - seances

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <header className="border-line border-b-4 pb-3">
        <Link to="/progres" className="text-xs font-bold underline">
          ← Mes progrès
        </Link>
        <h1 className="mt-1 text-xl">Mon historique 📅</h1>
        <p className="mt-1 text-xs">
          {seances} séance{seances > 1 ? 's' : ''} de muscu · {kore} cours Kore
        </p>
      </header>

      {data.length === 0 && (
        <>
          <Card hero>
            <p className="text-sm">
              Tes séances apparaîtront ici, jour par jour, dès que tu en auras terminé une 💖
            </p>
          </Card>
          <Link to="/seance" className={primaryButton}>
            Commencer une séance 💪
          </Link>
        </>
      )}

      {groups.map((group) => (
        <section key={group.weekStart} className="flex flex-col gap-2">
          <h2 className="text-sm">{formatWeek(group.weekStart)}</h2>
          <ul className="flex flex-col gap-2">
            {group.entries.map((entry) => {
              if (entry.kind === 'kore') {
                return (
                  <li
                    key={`kore-${entry.id}-${entry.date}`}
                    className="border-line bg-surface rounded-card flex items-center justify-between gap-3 border-2 px-3 py-2.5 text-xs"
                  >
                    <span>
                      <strong className="block text-sm">Cours Kore 🧘‍♀️</strong>
                      {formatDay(entry.date)}
                    </span>
                    {removingKore === entry.id ? (
                      <span className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRemovingKore(undefined)}
                          className="font-bold underline underline-offset-2"
                        >
                          Garder
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void db.kore.delete(entry.id)
                            setRemovingKore(undefined)
                          }}
                          className="border-line bg-primary text-on-accent rounded-button border-2 px-2 py-1 font-black"
                        >
                          Retirer
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRemovingKore(entry.id)}
                        aria-label={`Retirer le cours Kore du ${formatDay(entry.date)}`}
                        className="shrink-0 font-bold"
                      >
                        🗑️
                      </button>
                    )}
                  </li>
                )
              }
              const session = getSession(entry.workout.sessionId)
              const open = openId === entry.id
              const duration = (entry.workout.endedAt ?? entry.date) - entry.workout.startedAt
              return (
                <li
                  key={`seance-${entry.id}`}
                  className="border-line bg-surface rounded-card border-2 text-xs"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? undefined : entry.id)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left"
                  >
                    <span>
                      <span className="block">{formatDay(entry.date)}</span>
                      <strong className="block text-sm">
                        Séance {session.id} {session.emoji} {session.title}
                      </strong>
                      {formatDuration(duration)} · {entry.sets.length} série
                      {entry.sets.length > 1 ? 's' : ''}
                      {entry.workout.cardioMinutes
                        ? ` · cardio ${entry.workout.cardioMinutes} min`
                        : ''}
                      {entry.workout.effort && (
                        <span className="mt-1 block font-bold">
                          {effortLabel(entry.workout.effort)}
                        </span>
                      )}
                    </span>
                    <span aria-hidden className="text-sm font-black">
                      {open ? '✕' : '›'}
                    </span>
                  </button>
                  {open && (
                    <ul className="border-line flex flex-col gap-2 border-t-2 px-3 py-2.5">
                      {setsByExercise(entry.workout, entry.sets).map(({ exercise, sets }) => (
                        <li key={exercise.id}>
                          <strong className="block">{exercise.name}</strong>
                          {summarizeSets(exercise, sets)}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
