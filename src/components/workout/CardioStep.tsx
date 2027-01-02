import { useNavigate } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type CardioPart, type Workout } from '../../db/db'
import { getSession } from '../../data/program'
import {
  cardioElapsed,
  finishWorkout,
  toggleCardio,
  undoLastSet,
  updateWorkout,
} from '../../db/workouts'
import { CARDIO_MACHINES, firstCardioPart, lastCardioValues, switchMachine } from '../../lib/cardio'
import { useFrameNow, vibrate } from '../../lib/hooks'
import { formatClock } from '../../lib/workout'
import { useEffect } from 'react'
import { CardioSettings } from '../CardioSettings'
import { DumbbellLoader } from '../DumbbellLoader'
import { Card, PrimaryButton, ProgressBar, SecondaryButton, Tip } from '../ui'

/** Après ce temps, le cardio peut s'arrêter sans culpabilité. */
export const CARDIO_MIN_MINUTES = 15

export function CardioStep({ workout }: { workout: Workout }) {
  const session = getSession(workout.sessionId)
  const navigate = useNavigate()
  const workouts = useLiveQuery(() => db.workouts.toArray())
  const now = useFrameNow(!!workout.cardioResumedAt)
  const elapsedMs = cardioElapsed(workout, now)
  const elapsedSec = elapsedMs / 1000
  const totalMin = session.cardio.reduce((n, b) => n + b.minutes, 0)
  const running = !!workout.cardioResumedAt
  const allDone = elapsedSec >= totalMin * 60
  const enough = elapsedSec >= CARDIO_MIN_MINUTES * 60

  const bonusSec = Math.max(0, elapsedSec - totalMin * 60)

  // Petite vibration quand l'objectif est atteint (le chrono continue ensuite).
  useEffect(() => {
    if (allDone) vibrate([250, 120, 250])
  }, [allDone])

  if (!workouts) return <DumbbellLoader />
  const parts = workout.cardio?.length ? workout.cardio : [firstCardioPart(workout, workouts)]
  const part = parts.at(-1)!
  const save = (cardio: CardioPart[]) => updateWorkout(workout.id as number, { cardio })

  const finish = async () => {
    await save(parts)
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

      <CardioSettings
        part={part}
        onMachine={(machine) =>
          void save(
            switchMachine(
              parts,
              machine,
              lastCardioValues(workouts, machine, workout),
              cardioElapsed(workout),
            ),
          )
        }
        onValues={(values) => void save([...parts.slice(0, -1), { ...part, values }])}
      />

      <Card hero className="flex flex-1 flex-col items-center justify-center gap-1 py-5">
        <p
          className="font-display text-[clamp(72px,27vw,124px)] leading-none font-black"
          role="timer"
        >
          {allDone ? `+${formatClock(bonusSec)}` : formatClock(totalMin * 60 - elapsedSec)}
        </p>
        <p className="text-xs font-bold">
          {allDone
            ? `objectif de ${totalMin} min atteint ✨ tout ce que tu ajoutes compte`
            : `restantes sur ${formatClock(totalMin * 60)}`}
        </p>
      </Card>

      {!allDone && enough ? (
        <Tip>
          ✨ {CARDIO_MIN_MINUTES} min faites, c’est déjà top. Arrête-toi là si tu es fatiguée, ou
          continue jusqu’à {totalMin} si tu as l’énergie.
        </Tip>
      ) : (
        !allDone && <Tip>💡 {CARDIO_MACHINES[part.machine].tip}</Tip>
      )}

      <ProgressBar smooth value={elapsedSec / (totalMin * 60)} label="Cardio réalisé" />
      <p className="-mt-2 text-center text-xs">
        Total : {Math.floor(elapsedSec / 60)} min{allDone ? '' : ` sur ${totalMin}`} 🔥
      </p>

      {allDone ? (
        <div className="grid grid-cols-2 gap-3">
          <SecondaryButton
            onClick={async () => {
              await save(parts)
              await toggleCardio(workout)
            }}
          >
            {running ? 'Pause ⏸️' : 'Reprendre ▶️'}
          </SecondaryButton>
          <PrimaryButton onClick={finish}>Terminer ✅</PrimaryButton>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <PrimaryButton
            onClick={async () => {
              await save(parts)
              await toggleCardio(workout)
            }}
          >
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
