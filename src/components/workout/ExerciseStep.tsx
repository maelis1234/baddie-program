import { useState } from 'react'
import type { MachineSetting, SetLog, Workout } from '../../db/db'
import type { Exercise } from '../../data/types'
import { getSession } from '../../data/program'
import { logSet, updateWorkout } from '../../db/workouts'
import {
  formatSetResult,
  isExerciseDone,
  repsLabel,
  shouldIncrease,
  suggestSet,
  WEIGHT_STEP_KG,
} from '../../lib/workout'
import { Stepper } from '../Stepper'
import { MachineSettingsEditor } from '../MachineSettingsEditor'
import { HoldTimer } from '../HoldTimer'
import { Card, PrimaryButton, Tip } from '../ui'

function repsLabelFor(exercise: Exercise) {
  const unit = exercise.timed ? 'Secondes' : 'Répétitions'
  return exercise.perSide ? `${unit} / côté` : unit
}

function shortName(name: string) {
  return name
    .replace(/ (à la poulie|haltères?|assise|à la machine|machine)$/i, '')
    .replace(/ (haltères?)$/i, '')
}

export function ExerciseStep({
  workout,
  exercise,
  sets,
  counts,
  last,
  setting,
}: {
  workout: Workout
  exercise: Exercise
  /** Séries de la séance en cours (tous exercices). */
  sets: SetLog[]
  counts: Map<string, number>
  /** Séries de la dernière fois pour cet exercice. */
  last: SetLog[]
  setting?: MachineSetting
}) {
  const session = getSession(workout.sessionId)
  const done = sets.filter((s) => s.exerciseId === exercise.id)
  const totalSets = session.exercises.reduce((n, e) => n + e.sets, 0)
  const doneSets = session.exercises.reduce(
    (n, e) => n + Math.min(e.sets, counts.get(e.id) ?? 0),
    0,
  )
  const index = session.exercises.findIndex((e) => e.id === exercise.id)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <header>
        <p className="text-xs font-bold">
          Séance {session.id} {session.emoji}
        </p>
        <h1 className="text-xl">{session.title}</h1>
        <p className="mt-0.5 text-xs">
          {doneSets} série{doneSets > 1 ? 's' : ''} sur {totalSets} · exercice {index + 1} sur{' '}
          {session.exercises.length}
        </p>
      </header>

      <nav
        aria-label="Exercices de la séance"
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5"
      >
        {session.exercises.map((e) => {
          const finished = isExerciseDone(e, counts)
          const current = e.id === exercise.id
          return (
            <button
              key={e.id}
              type="button"
              aria-current={current ? 'step' : undefined}
              onClick={() => updateWorkout(workout.id as number, { currentExerciseId: e.id })}
              className={`border-line shrink-0 rounded-full border-2 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${
                current
                  ? 'bg-primary text-on-accent font-black'
                  : finished
                    ? 'bg-lilac text-on-accent'
                    : 'bg-surface'
              }`}
            >
              {finished ? '✓ ' : ''}
              {shortName(e.name)}
            </button>
          )
        })}
      </nav>

      <NormalCard workout={workout} exercise={exercise} done={done} last={last} setting={setting} />

      {exercise.tip && (
        <Card>
          <p className="text-[13px] font-black">💡 Technique</p>
          <p className="mt-1 text-xs">{exercise.tip}</p>
        </Card>
      )}
    </div>
  )
}

function ExerciseHeader({ exercise, setting }: { exercise: Exercise; setting?: MachineSetting }) {
  const [editing, setEditing] = useState(false)
  return (
    <div>
      <h2 className="text-lg leading-tight">{exercise.name}</h2>
      <p className="mt-0.5 text-xs">
        {repsLabel(exercise)} · récup{' '}
        {exercise.restSec >= 120 ? `${exercise.restSec / 60} min` : `${exercise.restSec} s`}
        {exercise.light ? ' · léger 🪶' : ''}
      </p>
      {!exercise.bodyweight && (
        <button
          type="button"
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
          className="border-line bg-bg mt-2 inline-block rounded-full border-2 px-2.5 py-0.5 text-left text-[11px] font-bold"
        >
          🎛️ {setting?.settings || 'Noter mes réglages'} {editing ? '✕' : '✏️'}
        </button>
      )}
      {editing && (
        <div className="border-line rounded-card mt-3 border-2 p-3">
          <MachineSettingsEditor
            exercise={exercise}
            setting={setting}
            showWeight={false}
            onSaved={() => setEditing(false)}
          />
        </div>
      )}
    </div>
  )
}

function NormalCard({
  workout,
  exercise,
  done,
  last,
  setting,
}: {
  workout: Workout
  exercise: Exercise
  done: SetLog[]
  last: SetLog[]
  setting?: MachineSetting
}) {
  const suggestion = suggestSet(exercise, done, last, setting?.currentWeightKg)
  // Les valeurs repartent de la suggestion à chaque nouvelle série (clé = nombre de séries).
  return (
    <SetForm
      key={`${exercise.id}-${done.length}`}
      workout={workout}
      exercise={exercise}
      done={done}
      last={last}
      setting={setting}
      initial={suggestion}
    />
  )
}

function SetForm({
  workout,
  exercise,
  done,
  last,
  setting,
  initial,
}: {
  workout: Workout
  exercise: Exercise
  done: SetLog[]
  last: SetLog[]
  setting?: MachineSetting
  initial: { weightKg: number; reps: number }
}) {
  const [weightKg, setWeight] = useState(initial.weightKg)
  const [reps, setReps] = useState(initial.reps)
  const [holding, setHolding] = useState(false)
  const finished = done.length >= exercise.sets
  const lastLine = last[0]
    ? `La dernière fois : ${last.map((s) => formatSetResult(exercise, s)).join(' · ')}`
    : undefined

  return (
    <Card hero className="flex flex-1 flex-col gap-4">
      <ExerciseHeader exercise={exercise} setting={setting} />

      {lastLine && !holding && (
        <Tip>
          ✨ {lastLine}
          {shouldIncrease(exercise, last) && !exercise.bodyweight ? '. Monte d’un cran !' : ''}
        </Tip>
      )}

      <ol className="divide-line flex flex-col divide-y-2 text-base">
        {Array.from({ length: exercise.sets }, (_, i) => {
          const s = done[i]
          const current = i === done.length
          return (
            <li key={i} className={`flex justify-between py-2.5 ${current ? 'font-black' : ''}`}>
              <span>
                Série {i + 1}
                {current ? ' ←' : ''}
              </span>
              <span className={s ? '' : 'opacity-60'}>
                {s ? `${formatSetResult(exercise, s)} ✅` : current ? 'en cours' : 'à faire'}
              </span>
            </li>
          )
        })}
      </ol>

      {finished ? (
        <p className="text-center text-sm font-black">Exercice terminé 🎀</p>
      ) : (
        <>
          {!holding && (
            <div className="flex flex-col gap-3">
              {!exercise.bodyweight && (
                <Stepper
                  size="lg"
                  label="Charge (kg)"
                  value={weightKg}
                  step={WEIGHT_STEP_KG}
                  onChange={setWeight}
                />
              )}
              <Stepper
                size="lg"
                label={repsLabelFor(exercise)}
                value={reps}
                step={exercise.timed ? 5 : 1}
                min={1}
                onChange={setReps}
              />
            </div>
          )}
          {exercise.timed && (
            <HoldTimer target={exercise.repsMin} onStop={setReps} onRunningChange={setHolding} />
          )}
          {!holding && (
            <PrimaryButton
              className="mt-auto py-4! text-lg!"
              onClick={() =>
                logSet(
                  workout,
                  { exerciseId: exercise.id, weightKg: exercise.bodyweight ? 0 : weightKg, reps },
                  exercise.restSec,
                )
              }
            >
              Série validée ✓
            </PrimaryButton>
          )}
        </>
      )}
    </Card>
  )
}
