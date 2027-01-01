import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type SetLog, type Workout } from '../db/db'
import type { Exercise } from '../data/types'
import { corrections } from '../data/alternatives'
import { getSession } from '../data/program'
import {
  buildHistory,
  type HistoryEntry,
  formatDay,
  formatWeek,
  groupByWeek,
  otherExercises,
  setsByExercise,
} from '../lib/history'
import { formatDuration, formatSetResult } from '../lib/workout'
import { effortLabel } from '../lib/effort'
import { Card, primaryButton } from '../components/ui'
import { CardioHistory } from '../components/CardioHistory'
import { CopyRecapButton } from '../components/CopyRecapButton'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { SetEditor } from '../components/SetEditor'
import { Sheet } from '../components/Sheet'
import { SwipeRow } from '../components/SwipeRow'
import { cancelWorkout, changeExercise } from '../db/workouts'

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
        <h1 className="mt-1 text-xl lg:text-3xl">Mon historique 📅</h1>
        <p className="mt-1 text-xs">
          {seances} séance{seances > 1 ? 's' : ''} de muscu · {kore} cours Kore
        </p>
        {data.length > 0 && (
          <p className="mt-1 text-[0.6875rem] opacity-70 lg:hidden">
            Glisse une ligne vers la gauche pour la supprimer.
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
          <ul className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3">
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

/** Confirmation avant de supprimer une séance (et pour supprimer au clavier). */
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
  return (
    <li className="border-line bg-surface rounded-card overflow-hidden border-2 text-xs">
      <SwipeRow actionLabel="Supprimer" onAction={() => void db.kore.delete(id)}>
        <div className={`flex items-center justify-between gap-3 px-3 py-2.5 ${pressable}`}>
          <span>
            <strong className="block text-sm">Cours Kore 🧘‍♀️</strong>
            {formatDay(date)}
          </span>
          <span className="font-bold lg:ml-auto">Lagree</span>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="sr-only focus:not-sr-only lg:not-sr-only lg:underline lg:opacity-70"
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
  const session = getSession(entry.workout.sessionId)
  const duration = (entry.workout.endedAt ?? entry.date) - entry.workout.startedAt
  return (
    <li
      className={`border-line bg-surface rounded-card overflow-hidden border-2 text-xs ${
        open ? 'lg:col-span-2' : ''
      }`}
    >
      <SwipeRow actionLabel="Supprimer" onAction={() => setConfirming(true)}>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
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
        className={`sr-only focus:not-sr-only ${
          open ? 'lg:not-sr-only lg:mx-5! lg:mb-3! lg:font-bold lg:underline' : ''
        }`}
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
        <ul className="border-line flex flex-col gap-2 border-t-2 px-3 py-2.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-5 lg:p-5">
          <li className="opacity-70 lg:col-span-2">Touche une série pour la corriger ✏️</li>
          {[
            ...setsByExercise(entry.workout, entry.sets),
            ...otherExercises(entry.workout, entry.sets),
          ].map(({ exercise, sets }) => (
            <ExerciseSets
              key={exercise.id}
              workout={entry.workout}
              exercise={exercise}
              sets={sets}
              doneIds={entry.sets.map((s) => s.exerciseId)}
            />
          ))}
          {!!entry.workout.cardioMinutes && <CardioHistory workout={entry.workout} />}
          <li className="lg:col-span-2">
            <CopyRecapButton workout={entry.workout} sets={entry.sets} />
          </li>
        </ul>
      )}
    </li>
  )
}

/** Les séries d'un exercice : toucher une série ouvre sa correction. */
function ExerciseSets({
  workout,
  exercise,
  sets,
  doneIds,
}: {
  workout: Workout
  exercise: Exercise
  sets: SetLog[]
  /** Exercices déjà faits dans la séance. */
  doneIds: string[]
}) {
  const [changing, setChanging] = useState(false)
  const { slotId, options } = corrections(workout, exercise.id, doneIds)
  const [editingId, setEditingId] = useState<number>()
  const setting = useLiveQuery(() => db.machineSettings.get(exercise.id), [exercise.id])
  const index = sets.findIndex((s) => s.id === editingId)
  const editing = sets[index]
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <strong>{exercise.name}</strong>
        {slotId && options.length > 0 && (
          <button
            type="button"
            onClick={() => setChanging(true)}
            aria-label={`Changer ${exercise.name}`}
            className="shrink-0 font-bold underline underline-offset-2"
          >
            Changer 🔄
          </button>
        )}
      </div>
      {changing && slotId && (
        <Sheet title="🔄 Quel exercice as-tu fait ?" onClose={() => setChanging(false)}>
          <p className="text-sm">
            Tes charges et tes répétitions sont gardées, seul l’exercice change.
          </p>
          <ul className="divide-line/20 mt-2 flex flex-col divide-y text-sm">
            {options.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => {
                    setChanging(false)
                    void changeExercise(workout.id as number, exercise.id, o.id, slotId)
                  }}
                  className="flex w-full justify-between py-2.5 text-left font-bold"
                >
                  {o.name} <span aria-hidden>›</span>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {sets.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-expanded={s.id === editingId}
            aria-label={`Série ${i + 1} : ${formatSetResult(exercise, s)}. Corriger`}
            onClick={() => setEditingId(s.id === editingId ? undefined : s.id)}
            className={`border-line rounded-button border-2 px-2.5 py-2 font-bold ${
              s.id === editingId ? 'bg-lilac text-on-accent' : 'bg-surface'
            }`}
          >
            {formatSetResult(exercise, s)}
          </button>
        ))}
      </div>
      {editing && (
        <div className="border-line rounded-card mt-2 border-2 p-3">
          <SetEditor
            key={editing.id}
            exercise={exercise}
            set={editing}
            index={index}
            values={setting?.availableWeights}
            onClose={() => setEditingId(undefined)}
          />
        </div>
      )}
    </li>
  )
}
