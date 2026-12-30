import { useEffect, useRef, useState } from 'react'
import { useFrameNow, vibrate } from '../lib/hooks'
import { playRestEnd } from '../lib/sound'
import { formatClock } from '../lib/workout'
import { PrimaryButton } from './ui'

/**
 * Chrono pour le gainage : on lance, on tient, on arrête et la durée est reprise.
 * « Par côté » : un seul chrono pour les deux côtés, avec un signal pour changer de côté
 * à mi-parcours ; la durée enregistrée est celle d'un côté.
 */
export function HoldTimer({
  target,
  perSide = false,
  onStop,
  onRunningChange,
}: {
  target: number
  perSide?: boolean
  onStop: (seconds: number) => void
  onRunningChange?: (running: boolean) => void
}) {
  const [startedAt, setStartedAt] = useState<number>()
  const now = useFrameNow(!!startedAt)
  const exact = startedAt ? Math.max(0, (now - startedAt) / 1000) : 0
  const elapsed = Math.floor(exact)
  const total = perSide ? target * 2 : target
  const reached = elapsed >= total
  const secondSide = perSide && elapsed >= target

  // Signal (son + vibration) au moment de changer de côté.
  const switched = useRef(false)
  useEffect(() => {
    if (!startedAt) switched.current = false
    else if (secondSide && !switched.current) {
      switched.current = true
      vibrate([200, 100, 200])
      playRestEnd()
    }
  }, [startedAt, secondSide])

  if (!startedAt) {
    return (
      <button
        type="button"
        onClick={() => {
          setStartedAt(Date.now())
          onRunningChange?.(true)
        }}
        className="border-line bg-lilac text-on-accent rounded-button border-2 py-3 text-base font-black"
      >
        Lancer le chrono ⏱️
      </button>
    )
  }
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <p
        className={`font-display text-[clamp(80px,28vw,128px)] leading-none font-black ${
          reached ? 'text-primary' : ''
        }`}
        role="timer"
        aria-live="off"
      >
        {formatClock(elapsed)}
      </p>
      <div
        role="progressbar"
        aria-label="Objectif de temps"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(elapsed, total)}
        className="border-line bg-bg h-4 w-full overflow-hidden rounded-full border-2"
      >
        <div
          className="bg-primary-soft h-full"
          style={{ width: `${Math.min(100, (exact / total) * 100)}%` }}
        />
      </div>
      {perSide && !reached && (
        <p className="text-lg font-black">{secondSide ? 'Côté droit 🔄' : 'Côté gauche'}</p>
      )}
      <p className="text-base font-black">
        {reached
          ? 'Objectif atteint ✨ tu peux arrêter'
          : perSide
            ? `Objectif : ${target} s de chaque côté, tiens bon 💪`
            : `Objectif : ${target} s, tiens bon 💪`}
      </p>
      <PrimaryButton
        className="mt-auto py-4! text-lg!"
        onClick={() => {
          vibrate(150)
          onStop(Math.max(1, perSide ? Math.round(elapsed / 2) : elapsed))
          setStartedAt(undefined)
          onRunningChange?.(false)
        }}
      >
        Stop
      </PrimaryButton>
    </div>
  )
}
