import { useEffect, useRef, useState } from 'react'
import type { Workout } from '../../db/db'
import type { Exercise } from '../../data/types'
import { updateWorkout } from '../../db/workouts'
import { useNow, vibrate } from '../../lib/hooks'
import { SET_DONE_MESSAGES, pickRandom } from '../../lib/messages'
import { formatClock } from '../../lib/workout'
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
  const now = useNow(250)
  const restUntil = workout.restUntil ?? now
  const remaining = (restUntil - now) / 1000
  const ended = useRef(false)
  const id = workout.id as number

  useEffect(() => {
    if (remaining <= 0 && !ended.current) {
      ended.current = true
      vibrate([250, 120, 250])
      void updateWorkout(id, { restUntil: undefined })
    }
  }, [remaining, id])

  const total = next.restSec
  const progress = Math.min(1, Math.max(0, 1 - remaining / total))

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-lg font-black">{message}</p>

      <Card hero className="flex flex-col items-center gap-3 py-6">
        <p className="text-xs font-bold tracking-widest uppercase">Repos 💤</p>
        <div
          className="relative flex size-44 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-primary-soft) ${progress * 360}deg, var(--color-bg) 0)`,
          }}
        >
          <div className="border-line bg-surface flex size-36 flex-col items-center justify-center rounded-full border-[3px]">
            <p className="font-display text-4xl font-black" role="timer" aria-live="off">
              {formatClock(remaining)}
            </p>
            <p className="text-[11px] font-bold">sur {formatClock(total)}</p>
          </div>
        </div>
      </Card>

      <Card>
        <p className="text-[11px] font-bold tracking-widest uppercase">Ensuite</p>
        <p className="mt-1 font-black">
          {next.name} · série {nextSetNumber} sur {next.sets}
        </p>
        <p className="mt-0.5 text-xs">{suggestion}</p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <SecondaryButton onClick={() => updateWorkout(id, { restUntil: restUntil + 30_000 })}>
          +30 s ⏱️
        </SecondaryButton>
        <SecondaryButton onClick={() => updateWorkout(id, { restUntil: undefined })}>
          Passer ⏭️
        </SecondaryButton>
      </div>
      <p className="text-center text-[11px]">
        📳 Ton téléphone vibre à la fin du repos (sur Android)
      </p>
    </div>
  )
}
