import { useEffect, useRef, useState } from 'react'
import type { MachineSetting, Workout } from '../../db/db'
import type { Exercise } from '../../data/types'
import { undoLastSet, updateWorkout } from '../../db/workouts'
import { useFrameNow, vibrate } from '../../lib/hooks'
import { SET_DONE_MESSAGES, pickRandom } from '../../lib/messages'
import { formatClock } from '../../lib/workout'
import { playRestEnd } from '../../lib/sound'
import { Card, SecondaryButton } from '../ui'
import { Sheet } from '../Sheet'
import { ExerciseGuide } from './ExerciseGuide'
import { ExercisePhoto, ExerciseThumb } from './ExercisePhoto'

export function RestStep({
  workout,
  next,
  nextSetNumber,
  suggestion,
  setting,
  choices,
}: {
  workout: Workout
  next: Exercise
  nextSetNumber: number
  suggestion: string
  setting?: MachineSetting
  /** Exercices pas encore finis, pour changer l'ordre si une machine est prise. */
  choices: Exercise[]
}) {
  const [panel, setPanel] = useState<'guide' | 'changer'>()
  const [message] = useState(() => pickRandom(SET_DONE_MESSAGES))
  const now = useFrameNow()
  const restUntil = workout.restUntil ?? now
  const remaining = (restUntil - now) / 1000
  const ended = useRef(false)
  const id = workout.id as number

  useEffect(() => {
    if (remaining <= 0 && !ended.current) {
      ended.current = true
      vibrate([250, 120, 250])
      // Pas de son si la récup était finie depuis longtemps (appli rouverte plus tard).
      if (remaining > -3) playRestEnd()
      void updateWorkout(id, { restUntil: undefined })
    }
  }, [remaining, id])

  const total = next.restSec
  const progress = Math.min(1, Math.max(0, 1 - remaining / total))

  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-center text-xl font-black">{message}</p>

      <Card hero className="flex flex-col items-center justify-center gap-3 py-5">
        <p className="text-sm font-bold tracking-widest uppercase">Récup 💤</p>
        <div
          className="relative flex aspect-square w-[min(58vw,240px)] items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-primary-soft) ${progress * 360}deg, var(--color-bg) 0)`,
          }}
        >
          <div className="border-line bg-surface flex aspect-square w-[82%] flex-col items-center justify-center rounded-full border-[3px]">
            <p
              className="font-display text-[clamp(44px,14vw,64px)] leading-none font-black"
              role="timer"
              aria-live="off"
            >
              {formatClock(remaining)}
            </p>
            <p className="mt-1 text-sm font-bold">sur {formatClock(total)}</p>
          </div>
        </div>
      </Card>

      <Card>
        <p className="text-[0.6875rem] font-bold tracking-widest uppercase">Ensuite</p>
        <div className="mt-2 flex items-center gap-3">
          <ExercisePhoto exerciseId={next.id} name={next.name} />
          <div className="min-w-0">
            <p className="text-base leading-tight font-black">{next.name}</p>
            <p className="mt-0.5 text-sm">
              Série {nextSetNumber} sur {next.sets} · {suggestion}
            </p>
            {setting?.settings && <p className="mt-0.5 text-xs">🎛️ {setting.settings}</p>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPanel('guide')}
            className="border-line/40 bg-surface rounded-full border px-2.5 py-1 text-[0.6875rem] font-bold"
          >
            📍 Comment se placer
          </button>
          {choices.length > 1 && (
            <button
              type="button"
              onClick={() => setPanel('changer')}
              className="border-line/40 bg-surface rounded-full border px-2.5 py-1 text-[0.6875rem] font-bold"
            >
              🔀 Machine prise ? Changer d’exercice
            </button>
          )}
        </div>
      </Card>

      {panel === 'guide' && (
        <Sheet title={next.name} onClose={() => setPanel(undefined)}>
          <ExerciseGuide exercise={next} />
        </Sheet>
      )}
      {panel === 'changer' && (
        <Sheet title="🔀 Faire un autre exercice d’abord" onClose={() => setPanel(undefined)}>
          <p className="mb-2 text-sm">
            La récup continue. Les exercices que tu sautes restent à faire : l’appli y reviendra
            avant le cardio.
          </p>
          <ul className="divide-line/20 flex flex-col divide-y">
            {choices
              .filter((e) => e.id !== next.id)
              .map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => {
                      void updateWorkout(id, { currentExerciseId: e.id })
                      setPanel(undefined)
                    }}
                    className="flex w-full items-center gap-3 py-2 text-left text-sm font-bold"
                  >
                    <ExerciseThumb exerciseId={e.id} />
                    <span className="flex-1">{e.name}</span>
                    <span aria-hidden>›</span>
                  </button>
                </li>
              ))}
          </ul>
        </Sheet>
      )}

      <div className="grid grid-cols-2 gap-3">
        <SecondaryButton
          className="py-3.5! text-base!"
          onClick={() => updateWorkout(id, { restUntil: restUntil + 30_000 })}
        >
          +30 s ⏱️
        </SecondaryButton>
        <SecondaryButton
          className="py-3.5! text-base!"
          onClick={() => updateWorkout(id, { restUntil: undefined })}
        >
          Passer ⏭️
        </SecondaryButton>
      </div>
      <button
        type="button"
        onClick={() => void undoLastSet(workout)}
        className="self-center text-sm font-bold underline underline-offset-2"
      >
        ↩️ Annuler la série
      </button>
    </div>
  )
}
