import { useId, useState } from 'react'
import type { MachineSetting } from '../db/db'
import type { Exercise } from '../data/types'
import { patchMachineSetting, saveMachineSetting } from '../db/workouts'
import { WEIGHT_STEP_KG } from '../lib/workout'
import { startingWeight } from '../data/startingWeights'
import { formatWeights, parseWeights, weightRange } from '../lib/weights'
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
  const [weight, setWeight] = useState(setting?.currentWeightKg || startingWeight(exercise.id) || 0)
  const [note, setNote] = useState(setting?.note ?? '')
  const [available, setAvailable] = useState<number[]>(setting?.availableWeights ?? [])
  const [draft, setDraft] = useState('')
  const [generating, setGenerating] = useState(false)
  const [range, setRange] = useState({ from: 5, to: 50, step: 5 })
  const withDraft = () => {
    const added = parseWeights(draft)
    return added.length ? parseWeights(formatWeights([...available, ...added])) : available
  }
  // Les poids sont gardés tout de suite : fermer le panneau ne les fait pas perdre.
  const changeAvailable = (weights: number[]) => {
    setAvailable(weights)
    void patchMachineSetting(exercise.id, {
      availableWeights: weights.length ? weights : undefined,
    })
  }
  // Ajoute le poids tapé (ou plusieurs, s'ils sont collés avec des espaces).
  const addDraft = () => {
    if (parseWeights(draft).length) changeAvailable(withDraft())
    setDraft('')
  }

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
          availableWeights: exercise.bodyweight ? undefined : withDraft(),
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
          onChange={(e) => {
            setSettings(e.target.value)
            void patchMachineSetting(exercise.id, { settings: e.target.value.trim() })
          }}
          placeholder="Ex. : siège 4 · dossier 2 · pieds au milieu"
          autoComplete="off"
        />
      </label>
      {!exercise.bodyweight && (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-w`} className="text-xs font-bold">
            Poids disponibles (kg)
          </label>
          <div className="flex gap-2">
            <input
              id={`${id}-w`}
              className={field}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={addDraft}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addDraft()
                }
              }}
              placeholder="Ex. : 4,5"
              inputMode="decimal"
              enterKeyHint="done"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={addDraft}
              disabled={parseWeights(draft).length === 0}
              className="border-line bg-surface rounded-button shrink-0 border-2 px-3 text-xs font-bold disabled:opacity-40"
            >
              Ajouter +
            </button>
          </div>
          {available.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Poids notés">
              {available.map((w) => (
                <li key={w}>
                  <button
                    type="button"
                    onClick={() => changeAvailable(available.filter((v) => v !== w))}
                    aria-label={`Retirer ${formatWeights([w])} kg`}
                    className="border-line bg-primary-light text-on-accent rounded-full border-2 px-2 py-0.5 text-[0.6875rem] font-bold"
                  >
                    {formatWeights([w])} ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[0.6875rem]">
            {available.length > 0
              ? `${available.length} poids enregistrés ✨ Le + et le − sauteront de l’un à l’autre.`
              : 'Ajoute-les un par un. Sans liste, le + et le − avancent de 1 kg.'}{' '}
            <button
              type="button"
              aria-expanded={generating}
              onClick={() => setGenerating(!generating)}
              className="font-bold underline underline-offset-2"
            >
              {generating ? 'Fermer' : 'Remplir une suite'}
            </button>
          </p>
          {generating && (
            <div className="border-line rounded-card flex flex-col gap-2 border-2 p-2">
              <div className="flex flex-col gap-2">
                <Stepper
                  label="De"
                  value={range.from}
                  step={0.5}
                  min={0.5}
                  onChange={(from) => setRange({ ...range, from })}
                />
                <Stepper
                  label="À"
                  value={range.to}
                  step={5}
                  min={1}
                  onChange={(to) => setRange({ ...range, to })}
                />
                <Stepper
                  label="Tous les"
                  value={range.step}
                  step={0.5}
                  min={0.5}
                  onChange={(step) => setRange({ ...range, step })}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  changeAvailable(weightRange(range.from, range.to, range.step))
                  setGenerating(false)
                }}
                className="border-line bg-surface rounded-button border-2 py-1 text-xs font-bold"
              >
                Remplir
              </button>
            </div>
          )}
        </div>
      )}
      {!exercise.bodyweight && showWeight && (
        <Stepper
          label="Charge actuelle (kg)"
          value={weight}
          step={WEIGHT_STEP_KG}
          values={available}
          onChange={setWeight}
        />
      )}
      <label htmlFor={`${id}-n`} className="flex flex-col gap-1 text-xs font-bold">
        Note
        <textarea
          id={`${id}-n`}
          className={`${field} min-h-16 resize-none`}
          value={note}
          onChange={(e) => {
            setNote(e.target.value)
            void patchMachineSetting(exercise.id, { note: e.target.value.trim() || undefined })
          }}
          placeholder="Ex. : machine du fond, près des miroirs"
        />
      </label>
      <PrimaryButton type="submit" className="py-1.5! text-sm!">
        Enregistrer 💾
      </PrimaryButton>
    </form>
  )
}
