import type { Workout } from '../../db/db'
import { saveWorkoutEffort } from '../../db/workouts'
import { EFFORTS } from '../../lib/effort'

/** Note d'effort de 1 à 5, à la fin de la séance. */
export function EffortPicker({ workout }: { workout: Workout }) {
  const id = workout.id as number
  return (
    <fieldset className="border-line bg-surface rounded-card flex flex-col gap-2 border-2 p-3">
      <legend className="sr-only">Effort de la séance</legend>
      <p className="text-sm font-black">Comment tu as trouvé ta séance ?</p>
      <div className="grid grid-cols-5 gap-1.5">
        {EFFORTS.map((e) => {
          const active = workout.effort === e.value
          return (
            <button
              key={e.value}
              type="button"
              aria-pressed={active}
              aria-label={`${e.value} sur 5, ${e.label}`}
              onClick={() => void saveWorkoutEffort(id, active ? undefined : e.value)}
              className={`border-line rounded-button flex flex-col items-center gap-0.5 border-2 py-2 ${
                active ? 'bg-primary text-on-accent' : 'bg-bg'
              }`}
            >
              <span aria-hidden className="text-xl">
                {e.emoji}
              </span>
              <span className="font-display text-lg leading-none font-black">{e.value}</span>
            </button>
          )
        })}
      </div>
      <p className="text-xs" role="status">
        {workout.effort
          ? `${EFFORTS[workout.effort - 1]?.label} ✨ C’est noté.`
          : '1 = très facile, 5 = très dur.'}
      </p>
    </fieldset>
  )
}
