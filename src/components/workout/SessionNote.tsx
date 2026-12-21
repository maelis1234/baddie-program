import { useState } from 'react'
import type { Workout } from '../../db/db'
import { saveWorkoutNote } from '../../db/workouts'

/** Note libre sur la séance, pendant ou à la fin. */
export function SessionNote({
  workout,
  startOpen = false,
}: {
  workout: Workout
  startOpen?: boolean
}) {
  const [open, setOpen] = useState(startOpen || !!workout.note)
  const [text, setText] = useState(workout.note ?? '')
  const [saved, setSaved] = useState(false)

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-center text-xs font-bold underline underline-offset-2"
      >
        📝 Ajouter une note à la séance
      </button>
    )
  }
  return (
    <label className="border-line bg-surface rounded-card flex flex-col gap-1.5 border-2 p-3 text-xs font-bold">
      Note de séance 📝
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setSaved(false)
        }}
        onBlur={async () => {
          await saveWorkoutNote(workout.id as number, text)
          setSaved(true)
        }}
        placeholder="ex. genou un peu sensible, super forme, machine du fond…"
        className="border-line bg-bg rounded-button placeholder:text-ink/50 focus-visible:ring-primary min-h-16 resize-none border-2 px-3 py-2 text-sm font-normal focus:outline-none focus-visible:ring-2"
      />
      <span role="status" className="font-normal">
        {saved ? 'Note enregistrée ✨' : 'Elle s’enregistre quand tu sors du champ.'}
      </span>
    </label>
  )
}
