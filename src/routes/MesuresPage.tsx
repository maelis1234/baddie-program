import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { deleteMeasurement } from '../db/workouts'
import {
  METRICS,
  formatDate,
  formatNumber,
  latestWithDelta,
  series,
  sortByDateDesc,
  type MetricKey,
} from '../lib/measures'
import { Card, Tip, primaryButton } from '../components/ui'
import { DumbbellLoader } from '../components/DumbbellLoader'
import { MeasureChart } from '../components/MeasureChart'

function deltaLabel(delta: number | undefined, unit: string) {
  if (delta === undefined) return null
  if (delta === 0) return '= stable'
  const sign = delta > 0 ? '+' : '−'
  return `${sign}${formatNumber(Math.abs(delta))} ${unit}${delta < 0 ? ' 💖' : ''}`
}

export function MesuresPage() {
  const list = useLiveQuery(() => db.measurements.toArray())
  const [open, setOpen] = useState<MetricKey>()
  const [confirmId, setConfirmId] = useState<number>()

  if (!list) return <DumbbellLoader />
  const sorted = sortByDateDesc(list)
  const last = sorted[0]

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <header className="border-line border-b-4 pb-3">
        <h1 className="text-xl lg:text-3xl">Mes mensurations 📏</h1>
        <p className="mt-1 text-xs">
          {last
            ? `Dernière mesure : ${formatDate(last.date)}${sorted.length > 1 ? ' · comparée à la précédente' : ''}`
            : 'Toutes les 2 semaines, pour suivre ton évolution'}
        </p>
      </header>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8">
        <div className="flex flex-col gap-4 lg:gap-6">
          {last ? (
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-3.5">
              {METRICS.map((m) => {
                const info = latestWithDelta(list, m.key)
                const isOpen = open === m.key
                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? undefined : m.key)}
                    className={`border-line rounded-card border-2 p-3 text-left transition hover:-translate-y-0.5 lg:p-4 ${
                      isOpen ? 'bg-lilac text-on-accent' : 'bg-surface'
                    }`}
                  >
                    <span className="block text-xs font-bold">
                      {m.label}
                      {m.optional ? ' (optionnel)' : ''}
                    </span>
                    <span className="font-display block text-2xl font-black">
                      {info ? `${formatNumber(info.value)} ${m.unit}` : '—'}
                    </span>
                    <span className="block text-[0.6875rem]">
                      {deltaLabel(info?.delta, m.unit) ?? ' '}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <Card hero>
              <p className="text-sm">
                Pas encore de mesure. Prends ta première aujourd’hui : elle servira de point de
                départ 💖
              </p>
            </Card>
          )}

          {open && (
            <Card hero>
              <p className="mb-2 text-[0.8125rem] font-black">
                {METRICS.find((m) => m.key === open)?.label} : ton évolution 📈
              </p>
              <MeasureChart
                points={series(list, open)}
                unit={METRICS.find((m) => m.key === open)?.unit ?? ''}
                label={METRICS.find((m) => m.key === open)?.label ?? ''}
              />
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Link to="/mesures/nouvelle" className={primaryButton}>
            Ajouter une mesure ➕
          </Link>

          <Tip>
            💡 Mesure-toi le matin, au même endroit, avec le mètre ruban bien à plat. Touche une
            carte pour voir son évolution.
          </Tip>

          {sorted.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm">Historique</h2>
              <ul className="flex flex-col gap-2">
                {sorted.map((m) => (
                  <li
                    key={m.id}
                    className="border-line bg-surface rounded-card flex flex-col gap-1 border-2 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm">{formatDate(m.date)}</strong>
                      {confirmId === m.id ? (
                        <span className="flex gap-2">
                          <button
                            type="button"
                            className="font-bold underline"
                            onClick={() => setConfirmId(undefined)}
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            className="font-black text-red-700 underline dark:text-red-300"
                            onClick={() => {
                              void deleteMeasurement(m.id as number)
                              setConfirmId(undefined)
                            }}
                          >
                            Supprimer
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Supprimer la mesure du ${formatDate(m.date)}`}
                          className="opacity-70"
                          onClick={() => setConfirmId(m.id)}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                    <p>
                      {METRICS.filter((k) => m[k.key] !== undefined)
                        .map((k) => `${k.label} ${formatNumber(m[k.key]!)} ${k.unit}`)
                        .join(' · ')}
                    </p>
                    {m.note && <p className="opacity-70">📝 {m.note}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
