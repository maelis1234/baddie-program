import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { getSession } from '../data/program'
import {
  buildHistory,
  type HistoryEntry,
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
import { SwipeRow } from '../components/SwipeRow'
import { useLongPress } from '../lib/hooks'
import { cancelWorkout } from '../db/workouts'

export function HistoriquePage() {
  const data = useLiveQuery(async () => {
    const [workouts, sets, kore] = await Promise.all([
      db.workouts.toArray(),
      db.sets.toArray(),
      db.kore.toArray(),
    ])
    return buildHistory(workouts, sets, kore)
  })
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
        {data.length > 0 && (
          <p className="mt-1 text-[11px] opacity-70">
            Glisse une ligne vers la gauche, ou reste appuyée dessus, pour la supprimer.
          </p>
        )}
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
                  <KoreItem
                    key={`kore-${entry.id}-${entry.date}`}
                    id={entry.id}
                    date={entry.date}
                  />
                )
              }
              return (
                <SeanceItem
                  key={`seance-${entry.id}`}
                  entry={entry}
                  open={openId === entry.id}
                  onToggle={() => setOpenId(openId === entry.id ? undefined : entry.id)}
                />
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

const pressable = 'select-none [-webkit-touch-callout:none]'

/** Confirmation qui apparaît après un appui long. */
function ConfirmRemove({
  label,
  onCancel,
  onConfirm,
}: {
  label: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <div className="border-line/20 flex items-center justify-between gap-2 border-t px-3 py-2">
      <span className="font-bold">{label}</span>
      <span className="flex shrink-0 items-center gap-3">
        <button type="button" onClick={onCancel} className="font-bold underline underline-offset-2">
          Garder
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="border-line bg-primary text-on-accent rounded-button border-2 px-2 py-1 font-black"
        >
          Supprimer
        </button>
      </span>
    </div>
  )
}

function KoreItem({ id, date }: { id: number; date: number }) {
  const [confirming, setConfirming] = useState(false)
  const press = useLongPress(() => setConfirming(true))
  return (
    <li className="border-line bg-surface rounded-card overflow-hidden border-2 text-xs">
      <SwipeRow actionLabel="Supprimer" onAction={() => void db.kore.delete(id)}>
        <div
          {...press}
          className={`flex items-center justify-between gap-3 px-3 py-2.5 ${pressable}`}
        >
          <span>
            <strong className="block text-sm">Cours Kore 🧘‍♀️</strong>
            {formatDay(date)}
          </span>
          <span className="font-bold">Lagree</span>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="sr-only focus:not-sr-only"
          >
            Supprimer ce cours
          </button>
        </div>
      </SwipeRow>
      {confirming && (
        <ConfirmRemove
          label="Supprimer ce cours ?"
          onCancel={() => setConfirming(false)}
          onConfirm={() => void db.kore.delete(id)}
        />
      )}
    </li>
  )
}

function SeanceItem({
  entry,
  open,
  onToggle,
}: {
  entry: Extract<HistoryEntry, { kind: 'seance' }>
  open: boolean
  onToggle: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const press = useLongPress(() => setConfirming(true))
  const session = getSession(entry.workout.sessionId)
  const duration = (entry.workout.endedAt ?? entry.date) - entry.workout.startedAt
  return (
    <li className="border-line bg-surface rounded-card overflow-hidden border-2 text-xs">
      <SwipeRow
        actionLabel="Supprimer"
        onAction={() => void cancelWorkout(entry.workout.id as number)}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          {...press}
          className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left ${pressable}`}
        >
          <span>
            <span className="block">{formatDay(entry.date)}</span>
            <strong className="block text-sm">
              Séance {session.id} {session.emoji} {session.title}
            </strong>
            {formatDuration(duration)} · {entry.sets.length} série
            {entry.sets.length > 1 ? 's' : ''}
            {entry.workout.cardioMinutes ? ` · cardio ${entry.workout.cardioMinutes} min` : ''}
            {entry.workout.effort && (
              <span className="mt-1 block font-bold">{effortLabel(entry.workout.effort)}</span>
            )}
          </span>
          <span aria-hidden className="text-sm font-black">
            {open ? '✕' : '›'}
          </span>
        </button>
      </SwipeRow>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="sr-only focus:not-sr-only"
      >
        Supprimer cette séance
      </button>
      {confirming && (
        <ConfirmRemove
          label="Supprimer cette séance et ses séries ?"
          onCancel={() => setConfirming(false)}
          onConfirm={() => void cancelWorkout(entry.workout.id as number)}
        />
      )}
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
}
