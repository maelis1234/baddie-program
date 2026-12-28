import { useState } from 'react'
import type { MachineSetting, SetLog, Workout } from '../../db/db'
import type { Exercise } from '../../data/types'
import { alternativesFor, originalOf, workoutSession } from '../../data/alternatives'
import { EXERCISE_ZONE, getSession } from '../../data/program'
import { MUSCLE_LABEL, exerciseMuscleMap, musclesOf } from '../../data/muscles'
import { setupOf } from '../../data/setup'
import { breathingOf, machineAdjustOf } from '../../data/coaching'
import { needsWarmup, warmupKey, warmupSets } from '../../lib/warmup'
import { BodyMap, BodyMapLegend } from '../BodyMap'
import { logSet, removeSet, swapExercise, updateSet, updateWorkout } from '../../db/workouts'
import {
  formatKg,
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
import { Card, PrimaryButton, SecondaryButton } from '../ui'
import { Sheet } from '../Sheet'
import { unlockSound } from '../../lib/sound'
import { ExercisePhoto } from './ExercisePhoto'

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
  const session = workoutSession(workout)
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
    </div>
  )
}

type Panel = 'placement' | 'reglages' | 'remplacer' | 'muscles'

function ExerciseHeader({
  workout,
  exercise,
  setting,
  doneCount,
}: {
  workout: Workout
  exercise: Exercise
  setting?: MachineSetting
  doneCount: number
}) {
  const [panel, setPanel] = useState<Panel>()
  const close = () => setPanel(undefined)
  const muscles = musclesOf(exercise.id)
  const setup = setupOf(exercise.id)
  const adjust = machineAdjustOf(exercise.id)
  const breathing = breathingOf(exercise.id)
  const originalId = originalOf(workout, exercise.id)
  const swapped = originalId !== exercise.id
  const original = getSession(workout.sessionId).exercises.find((e) => e.id === originalId)
  const options = alternativesFor(originalId)
  const list = workoutSession(workout).exercises
  const idx = list.findIndex((e) => e.id === exercise.id)
  const partner =
    exercise.superset === 'a'
      ? list[idx + 1]
      : exercise.superset === 'b'
        ? list[idx - 1]
        : undefined
  const pills: { id: Panel; label: string; show: boolean }[] = [
    {
      id: 'placement',
      label: '📍 Se placer',
      show: setup.length > 0 || adjust.length > 0 || !!exercise.tip,
    },
    {
      id: 'reglages',
      label: setting?.settings ? `🎛️ ${setting.settings}` : '🎛️ Réglages',
      show: !exercise.bodyweight,
    },
    { id: 'muscles', label: '🎯 Muscles', show: muscles.primary.length > 0 },
    { id: 'remplacer', label: swapped ? '🔄 Remplacé' : '🔄 Remplacer', show: options.length > 0 },
  ]
  return (
    <div>
      <div className="flex items-center gap-3">
        <ExercisePhoto exerciseId={exercise.id} name={exercise.name} />
        <h2 className="text-xl leading-tight">{exercise.name}</h2>
      </div>
      <p className="mt-1 text-xs">
        {repsLabel(exercise)} ·{' '}
        {exercise.superset === 'a'
          ? 'sans pause'
          : `récup ${exercise.restSec >= 120 ? `${exercise.restSec / 60} min` : `${exercise.restSec} s`}`}
        {exercise.light ? ' · léger 🪶' : ''}
        {muscles.primary.length > 0 &&
          ` · ${muscles.primary.map((m) => MUSCLE_LABEL[m].toLowerCase()).join(', ')}`}
      </p>
      {partner && (
        <p className="mt-1.5 text-xs">
          🔗 <span className="font-black">Superset</span>
          {exercise.superset === 'a'
            ? ` : enchaîne avec ${partner.name.toLowerCase()}, sans pause.`
            : ` avec ${partner.name.toLowerCase()} : récup après cette série.`}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {pills
          .filter((p) => p.show)
          .map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPanel(p.id)}
              className="border-line/40 bg-surface max-w-48 shrink-0 truncate rounded-full border px-2.5 py-1 text-[11px] font-bold"
            >
              {p.label}
            </button>
          ))}
      </div>

      {panel === 'placement' && (
        <Sheet title="📍 Avant de commencer" onClose={close}>
          <div className="divide-line/20 flex flex-col divide-y text-sm">
            {adjust.length > 0 && (
              <section className="pb-3">
                <h3 className="text-sm font-black">🎛️ Régler la machine</h3>
                <ul className="mt-1.5 flex list-disc flex-col gap-1.5 pl-5">
                  {adjust.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            )}
            {setup.length > 0 && (
              <section className="py-3">
                <h3 className="text-sm font-black">📍 Bien se placer</h3>
                <ol className="mt-1.5 flex list-decimal flex-col gap-1.5 pl-5">
                  {setup.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            )}
            {breathing && (
              <section className="py-3">
                <h3 className="text-sm font-black">🌬️ Respirer</h3>
                <p className="mt-1.5">{breathing}</p>
              </section>
            )}
            {exercise.tip && (
              <section className="pt-3">
                <h3 className="text-sm font-black">💡 Pendant le mouvement</h3>
                <p className="mt-1.5">{exercise.tip}</p>
              </section>
            )}
          </div>
        </Sheet>
      )}
      {panel === 'reglages' && (
        <Sheet title="🎛️ Réglages de la machine" onClose={close}>
          <MachineSettingsEditor
            exercise={exercise}
            setting={setting}
            showWeight={false}
            onSaved={close}
          />
        </Sheet>
      )}
      {panel === 'muscles' && (
        <Sheet title="🎯 Muscles travaillés" onClose={close}>
          <p className="text-sm">
            <span className="font-black">
              {muscles.primary.map((m) => MUSCLE_LABEL[m]).join(', ')}
            </span>
            {muscles.secondary.length > 0 &&
              ` · aide : ${muscles.secondary.map((m) => MUSCLE_LABEL[m].toLowerCase()).join(', ')}`}
          </p>
          <BodyMap map={exerciseMuscleMap(exercise.id)} className="mx-auto mt-3 max-w-64" />
          <BodyMapLegend />
        </Sheet>
      )}
      {panel === 'remplacer' && (
        <Sheet title="🔄 Machine prise ?" onClose={close}>
          {doneCount > 0 ? (
            <p className="text-sm">
              Tu as déjà fait {doneCount} série{doneCount > 1 ? 's' : ''} sur cet exercice :
              termine-le, ou annule ces séries pour le remplacer.
            </p>
          ) : (
            <div className="flex flex-col gap-2 text-sm">
              <p className="font-bold">Remplace {swapped ? original?.name : exercise.name} par :</p>
              <ul className="divide-line/20 flex flex-col divide-y">
                {options
                  .filter((o) => o.id !== exercise.id)
                  .map((o) => (
                    <li key={o.id}>
                      <button
                        type="button"
                        onClick={() => {
                          void swapExercise(workout, originalId, o.id)
                          close()
                        }}
                        className="flex w-full justify-between py-2.5 text-left font-bold"
                      >
                        {o.name} <span aria-hidden>›</span>
                      </button>
                    </li>
                  ))}
              </ul>
              {swapped && original && (
                <button
                  type="button"
                  onClick={() => {
                    void swapExercise(workout, originalId, undefined)
                    close()
                  }}
                  className="self-start font-bold underline underline-offset-2"
                >
                  Revenir à {original.name}
                </button>
              )}
              <p className="text-xs opacity-80">Sa progression est suivie à part dans Progrès.</p>
              {(exercise.superset || original?.superset) && (
                <p className="text-xs opacity-80">
                  🔗 Avec une poulie ou une machine, le superset devient deux exercices séparés,
                  avec une récup entre les deux.
                </p>
              )}
            </div>
          )}
        </Sheet>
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
  const suggestion = suggestSet(
    exercise,
    done,
    last,
    setting?.currentWeightKg,
    setting?.availableWeights,
  )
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
  const [editingIndex, setEditingIndex] = useState<number>()
  const finished = done.length >= exercise.sets
  const lastLine = last[0]
    ? `La dernière fois : ${last.map((s) => formatSetResult(exercise, s)).join(' · ')}`
    : undefined

  return (
    <Card hero className="flex flex-1 flex-col gap-4">
      <ExerciseHeader
        workout={workout}
        exercise={exercise}
        setting={setting}
        doneCount={done.length}
      />

      {!lastLine && !exercise.bodyweight && !setting?.currentWeightKg && initial.weightKg > 0 && (
        <p className="text-xs">
          🌱 Première fois : je te propose {formatKg(initial.weightKg)} pour commencer
          {/haltère/i.test(exercise.name) ? ' (par haltère)' : ''}. Si les dernières répétitions
          sont faciles, monte d’un cran.
        </p>
      )}

      {lastLine && !holding && (
        <p className="text-xs">
          ✨ {lastLine}
          {shouldIncrease(exercise, last) && !exercise.bodyweight ? '. Monte d’un cran !' : ''}
        </p>
      )}

      {done.length === 0 && !holding && (
        <WarmupSets
          workout={workout}
          exercise={exercise}
          workingKg={weightKg}
          available={setting?.availableWeights}
        />
      )}

      <ol className="divide-line/20 flex flex-col divide-y text-base">
        {Array.from({ length: exercise.sets }, (_, i) => {
          const s = done[i]
          const current = i === done.length
          if (s && editingIndex === i) {
            return (
              <li key={i} className="py-2.5">
                <SetEditor
                  exercise={exercise}
                  set={s}
                  index={i}
                  values={setting?.availableWeights}
                  onClose={() => setEditingIndex(undefined)}
                />
              </li>
            )
          }
          if (s) {
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setEditingIndex(i)}
                  aria-label={`Série ${i + 1} : ${formatSetResult(exercise, s)}. Corriger`}
                  className="flex w-full justify-between py-2.5 text-left"
                >
                  <span>Série {i + 1}</span>
                  <span>
                    {formatSetResult(exercise, s)} ✅{' '}
                    <span aria-hidden className="text-xs">
                      ✏️
                    </span>
                  </span>
                </button>
              </li>
            )
          }
          return (
            <li key={i} className={`flex justify-between py-2.5 ${current ? 'font-black' : ''}`}>
              <span>
                Série {i + 1}
                {current ? ' ←' : ''}
              </span>
              <span className="opacity-60">{current ? 'en cours' : 'à faire'}</span>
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
                  values={setting?.availableWeights}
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
              onClick={() => {
                unlockSound()
                void logSet(
                  workout,
                  { exerciseId: exercise.id, weightKg: exercise.bodyweight ? 0 : weightKg, reps },
                  exercise.restSec,
                )
              }}
            >
              Série validée ✓
            </PrimaryButton>
          )}
        </>
      )}
    </Card>
  )
}

/** Séries légères avant les vraies séries, à cocher. Elles ne comptent pas dans les progrès. */
function WarmupSets({
  workout,
  exercise,
  workingKg,
  available,
}: {
  workout: Workout
  exercise: Exercise
  workingKg: number
  available?: number[]
}) {
  const session = workoutSession(workout)
  const zoneOf = (id: string) => EXERCISE_ZONE[originalOf(workout, id)]
  if (!needsWarmup(session.exercises, exercise.id, zoneOf)) return null
  const sets = warmupSets(workingKg, available)
  if (sets.length === 0) return null
  const checked = new Set(workout.warmupDone ?? [])
  const toggle = (key: string) => {
    const next = new Set(checked)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    void updateWorkout(workout.id as number, { warmupDone: [...next] })
  }
  return (
    <div className="border-line/20 border-y py-2">
      <p className="text-xs font-black">Échauffement 🔥</p>
      <ul className="mt-1 flex flex-col">
        {sets.map((w, i) => {
          const key = warmupKey(exercise.id, i)
          const isDone = checked.has(key)
          return (
            <li key={key}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                onClick={() => toggle(key)}
                className="flex w-full items-center justify-between py-1.5 text-left text-sm"
              >
                <span className={isDone ? 'line-through opacity-60' : ''}>
                  {w.reps} × {w.weightKg ? formatKg(w.weightKg) : 'très léger'}
                </span>
                <span
                  aria-hidden
                  className={`border-line rounded-button flex size-6 items-center justify-center border-2 text-xs font-black ${
                    isDone ? 'bg-primary text-on-accent' : 'bg-surface'
                  }`}
                >
                  {isDone ? '✓' : ''}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="text-[11px] opacity-80">
        Léger, pour préparer tes muscles. Pas compté dans tes progrès.
      </p>
    </div>
  )
}

/** Corriger ou supprimer une série déjà validée. */
function SetEditor({
  exercise,
  set,
  index,
  values,
  onClose,
}: {
  exercise: Exercise
  set: SetLog
  index: number
  values?: number[]
  onClose: () => void
}) {
  const [weightKg, setWeight] = useState(set.weightKg)
  const [reps, setReps] = useState(set.reps)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-black">Corriger la série {index + 1} ✏️</p>
      <div className={`grid ${exercise.bodyweight ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
        {!exercise.bodyweight && (
          <Stepper
            label="Charge (kg)"
            value={weightKg}
            step={WEIGHT_STEP_KG}
            values={values}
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
      <div className="grid grid-cols-2 gap-2">
        <SecondaryButton className="py-1.5! text-xs!" onClick={onClose}>
          Annuler
        </SecondaryButton>
        <PrimaryButton
          className="py-1.5! text-xs!"
          onClick={async () => {
            await updateSet(set.id as number, { weightKg, reps })
            onClose()
          }}
        >
          Enregistrer
        </PrimaryButton>
      </div>
      <button
        type="button"
        onClick={async () => {
          await removeSet(set)
          onClose()
        }}
        className="self-start text-xs font-bold underline underline-offset-2"
      >
        Supprimer cette série 🗑️
      </button>
    </div>
  )
}
