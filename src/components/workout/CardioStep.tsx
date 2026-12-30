import { useNavigate } from '@tanstack/react-router'
import type { Workout } from '../../db/db'
import { getSession } from '../../data/program'
import { cardioElapsed, finishWorkout, toggleCardio, undoLastSet } from '../../db/workouts'
import { useFrameNow, vibrate } from '../../lib/hooks'
import { formatClock } from '../../lib/workout'
import { useEffect, useRef } from 'react'
import { Card, PrimaryButton, ProgressBar, SecondaryButton, Tip } from '../ui'

/** Après ce temps, le cardio peut s'arrêter sans culpabilité. */
export const CARDIO_MIN_MINUTES = 15

const TIPS = {
  stepper: 'Tiens-toi droite, mains posées sur les poignées sans t’appuyer dessus.',
  tapis: 'Inclinaison entre 8 et 12 %, vitesse 4,5 à 5,5 km/h. Ne te tiens pas aux barres.',
}

export function CardioStep({ workout }: { workout: Workout }) {
  const session = getSession(workout.sessionId)
  const navigate = useNavigate()
  const now = useFrameNow(!!workout.cardioResumedAt)
  const elapsedSec = cardioElapsed(workout, now) / 1000
  const totalMin = session.cardio.reduce((n, b) => n + b.minutes, 0)
  const running = !!workout.cardioResumedAt

  // Bloc en cours : on enlève la durée des blocs déjà terminés.
  let before = 0
  let blockIndex = session.cardio.length - 1
  for (let i = 0; i < session.cardio.length; i++) {
    const end = before + (session.cardio[i]?.minutes ?? 0) * 60
    if (elapsedSec < end) {
      blockIndex = i
      break
    }
    if (i < session.cardio.length - 1) before = end
  }
  const block = session.cardio[blockIndex]!
  const remaining = block.minutes * 60 - (elapsedSec - before)
  const allDone = elapsedSec >= totalMin * 60
  const enough = elapsedSec >= CARDIO_MIN_MINUTES * 60

  // Petite vibration à chaque changement de machine et à la fin.
  const lastBlock = useRef(blockIndex)
  useEffect(() => {
    if (blockIndex !== lastBlock.current || allDone) vibrate([250, 120, 250])
    lastBlock.current = blockIndex
  }, [blockIndex, allDone])

  const finish = async () => {
    await finishWorkout(workout.id as number, Math.round(elapsedSec / 60))
    await navigate({ to: '/fin', search: { w: workout.id as number } })
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <header>
        <p className="text-xs font-bold">
          Après Séance {session.id} {session.emoji}
        </p>
        <h1 className="text-xl">Cardio 🔥</h1>
      </header>

      <div className="flex flex-col gap-2">
        {session.cardio.map((b, i) => (
          <div
            key={i}
            className={`border-line rounded-card flex items-center justify-between border-2 px-3 py-2 text-sm ${
              i === blockIndex && !allDone
                ? 'bg-primary text-on-accent font-black'
                : i < blockIndex || allDone
                  ? 'bg-lilac text-on-accent'
                  : 'bg-surface'
            }`}
          >
            <span>
              {i < blockIndex || allDone ? '✓ ' : ''}
              {b.machine === 'stepper' ? `${b.label} 🪜` : `${b.label} 🏃‍♀️`}
            </span>
            <span className="text-xs font-bold">{b.minutes} min</span>
          </div>
        ))}
      </div>

      <Card hero className="flex flex-1 flex-col items-center justify-center gap-1 py-8">
        <p
          className="font-display text-[clamp(72px,27vw,124px)] leading-none font-black"
          role="timer"
        >
          {allDone ? 'Fini ✨' : formatClock(remaining)}
        </p>
        <p className="text-xs font-bold">
          {allDone
            ? 'bravo, tout le cardio est fait'
            : `restantes sur ${formatClock(block.minutes * 60)}`}
        </p>
      </Card>

      {!allDone && enough ? (
        <Tip>
          ✨ {CARDIO_MIN_MINUTES} min faites, c’est déjà top. Arrête-toi là si tu es fatiguée, ou
          continue jusqu’à {totalMin} si tu as l’énergie.
        </Tip>
      ) : (
        !allDone && <Tip>💡 {TIPS[block.machine]}</Tip>
      )}

      <ProgressBar smooth value={elapsedSec / (totalMin * 60)} label="Cardio réalisé" />
      <p className="-mt-2 text-center text-xs">
        Total : {Math.floor(elapsedSec / 60)} min sur {totalMin} 🔥
      </p>

      {allDone ? (
        <PrimaryButton onClick={finish}>Terminer la séance ✅</PrimaryButton>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <PrimaryButton onClick={() => toggleCardio(workout)}>
            {running ? 'Pause ⏸️' : elapsedSec > 0 ? 'Reprendre ▶️' : 'Démarrer ▶️'}
          </PrimaryButton>
          {enough ? (
            <PrimaryButton onClick={finish} className="bg-lilac!">
              Je m’arrête là ✨
            </PrimaryButton>
          ) : (
            <SecondaryButton onClick={finish}>Terminer ✅</SecondaryButton>
          )}
        </div>
      )}
      {elapsedSec === 0 && session.exercises.length > 0 && (
        <button
          type="button"
          onClick={() => void undoLastSet(workout)}
          className="self-center text-xs font-bold underline underline-offset-2"
        >
          ↩️ Annuler la dernière série
        </button>
      )}
    </div>
  )
}
