import { useState } from 'react'
import type { Workout } from '../../db/db'
import { getSession } from '../../data/program'
import { updateWorkout } from '../../db/workouts'
import { useNow } from '../../lib/hooks'
import { formatClock } from '../../lib/workout'
import { Card, PrimaryButton, SecondaryButton, Tip } from '../ui'

const WARMUP_SEC = 5 * 60

const LEGS = [
  '5 min de vélo, allure tranquille',
  '10 squats au poids du corps',
  '10 ponts fessiers au sol',
  '10 cercles de hanches de chaque côté',
]
const UPPER = [
  '5 min de vélo ou de rameur, allure tranquille',
  '10 cercles de bras dans chaque sens',
  '10 rotations des épaules avec un bâton ou un élastique',
  '10 pompes contre le mur',
]

export function WarmupStep({ workout }: { workout: Workout }) {
  const session = getSession(workout.sessionId)
  const items = session.cardio.length === 1 ? LEGS : UPPER
  const [checked, setChecked] = useState<Set<number>>(new Set())
  const now = useNow(500)
  const started = workout.warmupStartedAt
  const remaining = started ? WARMUP_SEC - (now - started) / 1000 : WARMUP_SEC
  const start = () => updateWorkout(workout.id as number, { phase: 'exercises' })

  return (
    <div className="flex flex-1 flex-col gap-4">
      <header>
        <p className="text-xs font-bold">
          Avant Séance {session.id} {session.emoji}
        </p>
        <h1 className="text-xl">Échauffement 🔥</h1>
      </header>

      <Card hero className="flex flex-col items-center gap-1 py-8">
        <p
          className="font-display text-[clamp(56px,19vw,88px)] leading-none font-black"
          role="timer"
        >
          {remaining > 0 ? formatClock(remaining) : 'C’est bon ✨'}
        </p>
        <p className="text-xs font-bold">
          {remaining > 0 ? 'cardio tout doux' : 'tu es bien chaude'}
        </p>
        {!started && (
          <SecondaryButton
            className="mt-3 w-auto! px-6"
            onClick={() => updateWorkout(workout.id as number, { warmupStartedAt: Date.now() })}
          >
            Lancer le chrono ▶️
          </SecondaryButton>
        )}
      </Card>

      <Card>
        <p className="mb-2 text-[13px] font-black">À faire avant de commencer</p>
        <ul className="flex flex-col gap-2">
          {items.map((item, i) => {
            const on = checked.has(i)
            return (
              <li key={item}>
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={on}
                    onChange={() => {
                      const next = new Set(checked)
                      if (on) next.delete(i)
                      else next.add(i)
                      setChecked(next)
                    }}
                  />
                  <span
                    aria-hidden
                    className={`border-line peer-focus-visible:ring-primary flex size-6 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-black peer-focus-visible:ring-2 ${
                      on ? 'bg-primary text-on-accent' : 'bg-surface'
                    }`}
                  >
                    {on ? '✓' : ''}
                  </span>
                  <span className={on ? 'line-through opacity-60' : ''}>{item}</span>
                </label>
              </li>
            )
          })}
        </ul>
      </Card>

      <Tip>💡 Pour le 1er exercice, fais 1 ou 2 séries légères avant tes vraies séries.</Tip>

      <PrimaryButton onClick={start}>Je suis prête 💪</PrimaryButton>
      <button type="button" onClick={start} className="text-sm font-bold underline">
        Passer l’échauffement
      </button>
    </div>
  )
}
