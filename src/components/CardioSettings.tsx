import type { CardioPart } from '../db/db'
import type { CardioMachine } from '../data/types'
import { CARDIO_MACHINES, CARDIO_ORDER } from '../lib/cardio'
import { Stepper } from './Stepper'

/** Choix de la machine de cardio, et ses réglages. */
export function CardioSettings({
  part,
  onMachine,
  onValues,
}: {
  part: CardioPart
  onMachine: (machine: CardioMachine) => void
  onValues: (values: Record<string, number>) => void
}) {
  const { fields } = CARDIO_MACHINES[part.machine]
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="Machine de cardio" className="grid grid-cols-3 gap-2">
        {CARDIO_ORDER.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={m === part.machine}
            onClick={() => onMachine(m)}
            className={`border-line rounded-button border-2 px-1 py-2 text-xs font-bold ${
              m === part.machine ? 'bg-primary text-on-accent font-black' : 'bg-surface'
            }`}
          >
            <span aria-hidden className="block text-lg leading-tight">
              {CARDIO_MACHINES[m].emoji}
            </span>
            {CARDIO_MACHINES[m].label}
          </button>
        ))}
      </div>
      <div className={`grid gap-2 ${fields.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {fields.map((f) => (
          <Stepper
            key={f.key}
            label={f.label}
            value={part.values[f.key] ?? f.start}
            step={f.step}
            min={f.min}
            onChange={(v) =>
              onValues({ ...part.values, [f.key]: Math.min(f.max, Math.round(v * 10) / 10) })
            }
          />
        ))}
      </div>
    </div>
  )
}
