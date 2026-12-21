import { useState } from 'react'
import { useNow, vibrate } from '../lib/hooks'
import { formatClock } from '../lib/workout'

/** Chrono pour le gainage : on lance, on tient, on arrête et la durée est reprise. */
export function HoldTimer({
  target,
  onStop,
}: {
  target: number
  onStop: (seconds: number) => void
}) {
  const [startedAt, setStartedAt] = useState<number>()
  const now = useNow(200)
  const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0
  const reached = elapsed >= target

  if (!startedAt) {
    return (
      <button
        type="button"
        onClick={() => setStartedAt(Date.now())}
        className="border-line bg-lilac text-on-accent rounded-button border-2 py-2 text-sm font-black"
      >
        Lancer le chrono ⏱️
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={() => {
        vibrate(150)
        onStop(Math.max(1, elapsed))
        setStartedAt(undefined)
      }}
      className={`border-line rounded-button border-2 py-2 text-sm font-black ${
        reached ? 'bg-primary text-on-accent' : 'bg-surface'
      }`}
    >
      <span className="font-display text-xl" role="timer">
        {formatClock(elapsed)}
      </span>{' '}
      · {reached ? 'objectif atteint ✨ Stop' : 'Stop'}
    </button>
  )
}
