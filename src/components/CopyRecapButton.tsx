import { useEffect, useState } from 'react'
import type { SetLog, Workout } from '../db/db'
import { workoutRecap } from '../lib/recap'
import { SecondaryButton } from './ui'

/** Copie le récap de la séance, prêt à coller dans une conversation. */
export function CopyRecapButton({ workout, sets }: { workout: Workout; sets: SetLog[] }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (state !== 'copied') return
    const t = setTimeout(() => setState('idle'), 2500)
    return () => clearTimeout(t)
  }, [state])

  const recap = workoutRecap(workout, sets)
  async function copy() {
    try {
      await navigator.clipboard.writeText(recap)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <SecondaryButton onClick={() => void copy()}>
        <span aria-live="polite">
          {state === 'copied' ? 'Récap copié ✅' : 'Copier le récap 📋'}
        </span>
      </SecondaryButton>
      {state === 'failed' && (
        <label className="flex flex-col gap-1 text-xs font-bold">
          La copie n’a pas marché : sélectionne le texte pour le copier.
          <textarea
            readOnly
            rows={8}
            value={recap}
            onFocus={(e) => e.target.select()}
            className="border-line bg-surface rounded-button border-2 p-2 text-base font-normal"
          />
        </label>
      )}
    </div>
  )
}
