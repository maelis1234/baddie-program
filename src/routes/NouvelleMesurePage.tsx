import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import type { Measurement } from '../db/db'
import { addMeasurement } from '../db/workouts'
import { METRICS, parseNumber, type MetricKey } from '../lib/measures'
import { PrimaryButton, Tip } from '../components/ui'

const field =
  'border-line bg-surface rounded-button w-full border-2 px-3 py-2 text-base placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'

function todayInput() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function NouvelleMesurePage() {
  const navigate = useNavigate()
  const [date, setDate] = useState(todayInput)
  const [values, setValues] = useState<Partial<Record<MetricKey, string>>>({})
  const [note, setNote] = useState('')
  const [error, setError] = useState<string>()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const entry: Omit<Measurement, 'id'> = { date: new Date(`${date}T09:00`).getTime() }
    for (const m of METRICS) {
      const n = parseNumber(values[m.key] ?? '')
      if (n !== undefined) entry[m.key] = n
    }
    if (METRICS.every((m) => entry[m.key] === undefined)) {
      setError('Remplis au moins une mesure 💖')
      return
    }
    if (note.trim()) entry.note = note.trim()
    await addMeasurement(entry)
    await navigate({ to: '/mesures' })
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 px-5 pt-6 pb-6 lg:mx-auto lg:w-full lg:max-w-2xl lg:gap-5"
    >
      <header className="border-line border-b-4 pb-3">
        <Link to="/mesures" className="text-xs font-bold underline">
          ← Mes mesures
        </Link>
        <h1 className="mt-1 text-xl lg:text-3xl">Nouvelle mesure 📏</h1>
      </header>

      <label className="flex flex-col gap-1 text-xs font-bold">
        Date
        <input
          type="date"
          className={field}
          value={date}
          max={todayInput()}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        {METRICS.map((m) => (
          <label key={m.key} className="flex flex-col gap-1 text-xs font-bold">
            {m.label} ({m.unit}
            {m.optional ? ', optionnel' : ''})
            <input
              className={field}
              inputMode="decimal"
              autoComplete="off"
              placeholder={m.unit === 'kg' ? 'ex. 60' : 'ex. 72,5'}
              value={values[m.key] ?? ''}
              onChange={(e) => {
                setValues({ ...values, [m.key]: e.target.value })
                setError(undefined)
              }}
            />
          </label>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-xs font-bold">
        Note (optionnel)
        <textarea
          className={`${field} min-h-16 resize-none`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="ex. après une semaine chargée"
        />
      </label>

      <Tip>💡 Le matin, au même endroit, mètre ruban bien à plat.</Tip>

      {error && (
        <p role="alert" className="text-center text-sm font-black">
          {error}
        </p>
      )}

      <PrimaryButton type="submit">Enregistrer 💾</PrimaryButton>
    </form>
  )
}
