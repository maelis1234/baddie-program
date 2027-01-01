import { useState } from 'react'
import type { Exercise } from '../data/types'
import type { SetLog } from '../db/db'
import { removeSet, updateSet } from '../db/workouts'
import { repsLabelFor, WEIGHT_STEP_KG } from '../lib/workout'
import { Stepper } from './Stepper'
import { PrimaryButton, SecondaryButton } from './ui'

/** Corriger ou supprimer une série déjà validée. */
export function SetEditor({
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
  const [confirming, setConfirming] = useState(false)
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
          if (!confirming) return setConfirming(true)
          await removeSet(set)
          onClose()
        }}
        className="self-start text-xs font-bold underline underline-offset-2"
      >
        {confirming ? 'Touche encore pour la supprimer 🗑️' : 'Supprimer cette série 🗑️'}
      </button>
    </div>
  )
}
