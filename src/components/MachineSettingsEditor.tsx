import { useId, useState } from 'react'
import type { MachineSetting } from '../db/db'
import type { Exercise } from '../data/types'
import { saveMachineSetting } from '../db/workouts'
import { weightStep } from '../lib/workout'
import { Stepper } from './Stepper'
import { PrimaryButton } from './ui'

const field =
  'border-line bg-bg rounded-button w-full border-2 px-3 py-2 text-sm placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'

/** Formulaire des réglages d'une machine, utilisé dans Réglages et pendant la séance. */
export function MachineSettingsEditor({
  exercise,
  setting,
  onSaved,
  showWeight = true,
}: {
  exercise: Exercise
  setting?: MachineSetting
  onSaved?: () => void
  /** Pendant la séance, la charge se règle avec les compteurs : on la masque ici. */
  showWeight?: boolean
}) {
  const id = useId()
  const [settings, setSettings] = useState(setting?.settings ?? '')
  const [weight, setWeight] = useState(setting?.currentWeightKg ?? 0)
  const [note, setNote] = useState(setting?.note ?? '')

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault()
        await saveMachineSetting(exercise.id, {
          settings,
          currentWeightKg: exercise.bodyweight
            ? undefined
            : showWeight
              ? weight
              : setting?.currentWeightKg,
          note,
        })
        onSaved?.()
      }}
    >
      <label htmlFor={`${id}-s`} className="flex flex-col gap-1 text-xs font-bold">
        Réglages de la machine
        <input
          id={`${id}-s`}
          className={field}
          value={settings}
          onChange={(e) => setSettings(e.target.value)}
          placeholder="Ex. : siège 4 · dossier 2 · pieds au milieu"
          autoComplete="off"
        />
      </label>
      {!exercise.bodyweight && showWeight && (
        <Stepper
          label="Charge actuelle (kg)"
          value={weight}
          step={weightStep(exercise)}
          onChange={setWeight}
        />
      )}
      <label htmlFor={`${id}-n`} className="flex flex-col gap-1 text-xs font-bold">
        Note
        <textarea
          id={`${id}-n`}
          className={`${field} min-h-16 resize-none`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ex. : machine du fond, près des miroirs"
        />
      </label>
      <PrimaryButton type="submit" className="py-2.5! text-base!">
        Enregistrer 💾
      </PrimaryButton>
    </form>
  )
}
