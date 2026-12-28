import type { Exercise } from '../../data/types'
import { breathingOf, machineAdjustOf } from '../../data/coaching'
import { setupOf } from '../../data/setup'
import { MUSCLE_LABEL, exerciseMuscleMap, musclesOf } from '../../data/muscles'
import { BodyMap, BodyMapLegend } from '../BodyMap'

/** Les consignes d'un exercice : réglage, placement, respiration, geste. */
export function ExerciseGuide({
  exercise,
  showMuscles = false,
}: {
  exercise: Pick<Exercise, 'id' | 'tip'>
  showMuscles?: boolean
}) {
  const adjust = machineAdjustOf(exercise.id)
  const setup = setupOf(exercise.id)
  const breathing = breathingOf(exercise.id)
  const muscles = musclesOf(exercise.id)
  return (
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
        <section className="py-3">
          <h3 className="text-sm font-black">💡 Pendant le mouvement</h3>
          <p className="mt-1.5">{exercise.tip}</p>
        </section>
      )}
      {showMuscles && muscles.primary.length > 0 && (
        <section className="pt-3">
          <h3 className="text-sm font-black">🎯 Muscles travaillés</h3>
          <p className="mt-1.5">
            <span className="font-black">
              {muscles.primary.map((m) => MUSCLE_LABEL[m]).join(', ')}
            </span>
            {muscles.secondary.length > 0 &&
              ` · aide : ${muscles.secondary.map((m) => MUSCLE_LABEL[m].toLowerCase()).join(', ')}`}
          </p>
          <BodyMap map={exerciseMuscleMap(exercise.id)} className="mx-auto mt-3 max-w-56" />
          <BodyMapLegend />
        </section>
      )}
    </div>
  )
}
