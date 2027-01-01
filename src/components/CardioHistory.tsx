import { useState } from 'react'
import { db, type CardioPart, type Workout } from '../db/db'
import { updateWorkout } from '../db/workouts'
import { describeCardio, firstCardioPart, lastCardioValues } from '../lib/cardio'
import { CardioSettings } from './CardioSettings'
import { PrimaryButton, SecondaryButton } from './ui'

/** Le cardio d'une séance passée, avec ses réglages modifiables. */
export function CardioHistory({ workout }: { workout: Workout }) {
  const [draft, setDraft] = useState<CardioPart[]>()
  const lines = describeCardio(workout)
  const change = (i: number, part: CardioPart) =>
    setDraft((parts) => parts?.map((p, j) => (j === i ? part : p)))

  return (
    <li className="lg:col-span-2">
      <div className="flex items-baseline justify-between gap-3">
        <strong>Cardio 🔥</strong>
        {!draft && (
          <button
            type="button"
            onClick={async () =>
              setDraft(workout.cardio ?? [firstCardioPart(workout, await db.workouts.toArray())])
            }
            className="shrink-0 font-bold underline underline-offset-2"
          >
            {lines.length ? 'Modifier ✏️' : 'Noter mes réglages ✏️'}
          </button>
        )}
      </div>
      {!draft &&
        (lines.length ? lines : [`${workout.cardioMinutes} min`]).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      {draft && (
        <div className="border-line rounded-card mt-2 flex flex-col gap-4 border-2 p-3">
          {draft.map((part, i) => (
            <CardioSettings
              key={i}
              part={part}
              onValues={(values) => change(i, { ...part, values })}
              onMachine={async (machine) =>
                change(i, {
                  ...part,
                  machine,
                  values: lastCardioValues(await db.workouts.toArray(), machine, workout),
                })
              }
            />
          ))}
          <div className="grid grid-cols-2 gap-2">
            <SecondaryButton className="py-1.5! text-xs!" onClick={() => setDraft(undefined)}>
              Annuler
            </SecondaryButton>
            <PrimaryButton
              className="py-1.5! text-xs!"
              onClick={async () => {
                await updateWorkout(workout.id as number, { cardio: draft })
                setDraft(undefined)
              }}
            >
              Enregistrer
            </PrimaryButton>
          </div>
        </div>
      )}
    </li>
  )
}
