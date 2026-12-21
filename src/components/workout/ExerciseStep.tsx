import { useState } from 'react'
import type { MachineSetting, SetLog, Workout } from '../../db/db'
import type { Exercise } from '../../data/types'
import { getSession } from '../../data/program'
import { decideTestSet, logSet, logTestSet, updateWorkout } from '../../db/workouts'
import {
  formatKg,
  formatSetResult,
  isExerciseDone,
  repsLabel,
  shouldIncrease,
  suggestSet,
  testFeedback,
  WEIGHT_STEP_KG,
  type Reserve,
} from '../../lib/workout'
import { Stepper } from '../Stepper'
import { MachineSettingsEditor } from '../MachineSettingsEditor'
import { HoldTimer } from '../HoldTimer'
import { Card, PrimaryButton, SecondaryButton, Tip } from '../ui'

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
  const pending = sets.find((s) => s.id === workout.pendingTestSetId)
  const totalSets = session.exercises.reduce((n, e) => n + e.sets, 0)
  const doneSets = session.exercises.reduce(
    (n, e) => n + Math.min(e.sets, counts.get(e.id) ?? 0),
    0,
  )
  const index = session.exercises.findIndex((e) => e.id === exercise.id)

  return (
    <div className="flex flex-col gap-4">
      <header>
        <p className="text-xs font-bold">
          Séance {session.id} {session.emoji}
          {workout.isTest ? ' · semaine test 🔎' : ''}
        </p>
        <h1 className="text-xl">{session.title}</h1>
        <p className="mt-0.5 text-xs">
          {workout.isTest
            ? `${workout.testKept?.length ?? 0} charges trouvées sur ${session.exercises.length}`
            : `${doneSets} séries sur ${totalSets}`}{' '}
          · exercice {index + 1} sur {session.exercises.length}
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

      {workout.isTest ? (
        <TestCard
          key={`${exercise.id}-${done.length}-${pending?.id ?? ''}`}
          workout={workout}
          exercise={exercise}
          done={done}
          pending={pending}
          setting={setting}
        />
      ) : (
        <NormalCard
          workout={workout}
          exercise={exercise}
          done={done}
          last={last}
          setting={setting}
        />
      )}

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
        {repsLabel(exercise)} · repos{' '}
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
  const finished = done.length >= exercise.sets
  const lastLine = last[0]
    ? `La dernière fois : ${last.map((s) => formatSetResult(exercise, s)).join(' · ')}`
    : undefined

  return (
    <Card hero className="flex flex-col gap-4">
      <ExerciseHeader exercise={exercise} setting={setting} />

      {lastLine && (
        <Tip>
          ✨ {lastLine}
          {shouldIncrease(exercise, last) && !exercise.bodyweight ? '. Monte d’un cran !' : ''}
        </Tip>
      )}

      <ol className="divide-line flex flex-col divide-y-2 text-sm">
        {Array.from({ length: exercise.sets }, (_, i) => {
          const s = done[i]
          const current = i === done.length
          return (
            <li key={i} className={`flex justify-between py-1.5 ${current ? 'font-black' : ''}`}>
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
          <div className={`grid ${exercise.bodyweight ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
            {!exercise.bodyweight && (
              <Stepper
                label="Charge (kg)"
                value={weightKg}
                step={WEIGHT_STEP_KG}
                onChange={setWeight}
              />
            )}
            <Stepper
              label={repsLabelFor(exercise)}
              value={reps}
              step={exercise.timed ? 5 : 1}
              min={1}
              onChange={setReps}
            />
          </div>
          {exercise.timed && <HoldTimer target={exercise.repsMin} onStop={setReps} />}
          <PrimaryButton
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
        </>
      )}
    </Card>
  )
}

const RESERVES: { value: Reserve; label: string; timedLabel: string }[] = [
  { value: 0, label: '0', timedLabel: '0' },
  { value: 2, label: '1 ou 2', timedLabel: '5 à 10 s' },
  { value: 3, label: '3 ou +', timedLabel: '15 s ou +' },
]

function TestCard({
  workout,
  exercise,
  done,
  pending,
  setting,
}: {
  workout: Workout
  exercise: Exercise
  done: SetLog[]
  pending?: SetLog
  setting?: MachineSetting
}) {
  const kept = workout.testKept?.includes(exercise.id)
  const previous = done.at(-1)
  let start = previous?.weightKg ?? setting?.currentWeightKg ?? 0
  if (previous?.reserve === 0) start = Math.max(0, start - WEIGHT_STEP_KG)
  if (previous?.reserve === 3) start += WEIGHT_STEP_KG
  const [weightKg, setWeight] = useState(start)
  let startReps = exercise.timed ? (previous?.reps ?? exercise.repsMin) : exercise.repsMax
  if (exercise.timed && previous?.reserve === 0) startReps = Math.max(5, startReps - 5)
  if (exercise.timed && previous?.reserve === 3) startReps += 5
  const [reps, setReps] = useState(startReps)

  if (kept) {
    const keptSet = done.at(-1)
    return (
      <Card hero className="flex flex-col gap-3">
        <ExerciseHeader exercise={exercise} setting={setting} />
        <p className="text-center text-sm font-black">
          🎯{' '}
          {!keptSet
            ? 'Trouvé'
            : exercise.timed
              ? `Temps de départ : ${keptSet.reps} s`
              : exercise.bodyweight
                ? `Départ : ${keptSet.reps} répétitions`
                : `Charge de départ : ${formatKg(keptSet.weightKg)}`}
        </p>
      </Card>
    )
  }

  if (pending && pending.exerciseId === exercise.id) {
    const feedback = testFeedback((pending.reserve ?? 2) as Reserve, exercise.timed)
    const keep = () => decideTestSet(workout, pending, true, exercise.restSec)
    const retry = () => decideTestSet(workout, pending, false, exercise.restSec)
    return (
      <Card hero className="flex flex-col gap-3">
        <ExerciseHeader exercise={exercise} setting={setting} />
        <p className="text-center text-sm">Essai : {formatSetResult(exercise, pending)}</p>
        <Tip>
          {feedback.ok ? '🎯 ' : '🤔 '}
          {feedback.message}
        </Tip>
        {feedback.ok ? (
          <>
            <PrimaryButton onClick={keep}>
              Garder{' '}
              {exercise.timed
                ? `${pending.reps} s`
                : exercise.bodyweight
                  ? 'ça'
                  : formatKg(pending.weightKg)}{' '}
              ✓
            </PrimaryButton>
            <SecondaryButton onClick={retry}>Faire un autre essai</SecondaryButton>
          </>
        ) : (
          <>
            <PrimaryButton onClick={retry}>Faire un autre essai</PrimaryButton>
            <SecondaryButton onClick={keep}>Garder quand même</SecondaryButton>
          </>
        )}
      </Card>
    )
  }

  return (
    <Card hero className="flex flex-col gap-4">
      <ExerciseHeader exercise={exercise} setting={setting} />
      <Tip>
        🔎 Semaine test : on cherche {exercise.timed ? 'ton temps' : 'ta charge'} de départ. Essai{' '}
        {done.length + 1}
      </Tip>
      <p className="text-center text-xs font-bold">
        Objectif :{' '}
        {exercise.repsMin === exercise.repsMax
          ? exercise.repsMax
          : `${exercise.repsMin} à ${exercise.repsMax}`}{' '}
        {exercise.timed ? 'secondes tenues proprement' : 'répétitions propres'}
      </p>
      <div className={`grid ${exercise.bodyweight ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
        {!exercise.bodyweight && (
          <Stepper
            label="Charge (kg)"
            value={weightKg}
            step={WEIGHT_STEP_KG}
            onChange={setWeight}
          />
        )}
        <Stepper
          label={repsLabelFor(exercise)}
          value={reps}
          step={exercise.timed ? 5 : 1}
          min={1}
          onChange={setReps}
        />
      </div>
      {exercise.timed && <HoldTimer target={exercise.repsMin} onStop={setReps} />}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-center text-[13px] font-black">
          {exercise.timed
            ? 'Combien de secondes en plus tu aurais pu tenir ?'
            : 'Combien de répétitions en plus tu aurais pu faire ?'}
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {RESERVES.map((r) => (
            <button
              key={r.value}
              type="button"
              className="border-line bg-surface rounded-button active:bg-primary border-2 py-3 text-sm font-black"
              onClick={() =>
                logTestSet(workout, {
                  exerciseId: exercise.id,
                  weightKg: exercise.bodyweight ? 0 : weightKg,
                  reps,
                  reserve: r.value,
                })
              }
            >
              {exercise.timed ? r.timedLabel : r.label}
            </button>
          ))}
        </div>
      </fieldset>
    </Card>
  )
}
