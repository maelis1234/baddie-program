import { useEffect, useRef, useState } from 'react'
import type { Workout } from '../../db/db'
import type { Exercise } from '../../data/types'
import { undoLastSet, updateWorkout } from '../../db/workouts'
import { useFrameNow, vibrate } from '../../lib/hooks'
import { SET_DONE_MESSAGES, pickRandom } from '../../lib/messages'
import { formatClock } from '../../lib/workout'
import { playRestEnd } from '../../lib/sound'
import { Card, SecondaryButton } from '../ui'

export function RestStep({
  workout,
  next,
  nextSetNumber,
  suggestion,
}: {
  workout: Workout
  next: Exercise
  nextSetNumber: number
  suggestion: string
}) {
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

      <Card hero className="flex flex-1 flex-col items-center justify-center gap-4 py-6">
        <p className="text-sm font-bold tracking-widest uppercase">Récup 💤</p>
        <div
          className="relative flex aspect-square w-[min(76vw,320px)] items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-primary-soft) ${progress * 360}deg, var(--color-bg) 0)`,
          }}
        >
          <div className="border-line bg-surface flex aspect-square w-[82%] flex-col items-center justify-center rounded-full border-[3px]">
            <p
              className="font-display text-[clamp(56px,19vw,88px)] leading-none font-black"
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
        <p className="text-[11px] font-bold tracking-widest uppercase">Ensuite</p>
        <p className="mt-1 text-base font-black">
          {next.name} · série {nextSetNumber} sur {next.sets}
        </p>
        <p className="mt-0.5 text-sm">{suggestion}</p>
      </Card>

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
