import { useState } from 'react'
import { formatNumber, formatShortDate } from '../lib/measures'

const W = 320
const H = 150
const PAD = { top: 16, right: 12, bottom: 24, left: 36 }

/** Courbe d'une mensuration dans le temps. Touche un point pour voir sa valeur. */
export function MeasureChart({
  points,
  unit,
  label,
  emptyText = 'Le graphique apparaîtra à partir de ta 2e mesure ✨',
}: {
  points: { date: number; value: number }[]
  unit: string
  label: string
  emptyText?: string
}) {
  const [active, setActive] = useState(points.length - 1)

  if (points.length < 2) {
    return <p className="text-xs">{emptyText}</p>
  }

  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(1, max - min)
  const yMin = min - span * 0.2
  const yMax = max + span * 0.2
  const t0 = points[0]!.date
  const t1 = points.at(-1)!.date
  const x = (t: number) => PAD.left + ((t - t0) / Math.max(1, t1 - t0)) * (W - PAD.left - PAD.right)
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.top - PAD.bottom)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date)},${y(p.value)}`).join(' ')
  const current = points[active] ?? points.at(-1)!
  const step = (W - PAD.left - PAD.right) / (points.length - 1)

  return (
    <figure className="flex flex-col gap-1 lg:mx-auto lg:w-full lg:max-w-md">
      <p className="text-xs font-bold" aria-live="polite">
        {formatShortDate(current.date)} : {formatNumber(current.value)} {unit}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`${label} : de ${formatNumber(points[0]!.value)} à ${formatNumber(current.value)} ${unit}`}
      >
        {[min, max].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(v)}
              y2={y(v)}
              stroke="var(--color-line)"
              strokeOpacity={0.15}
            />
            <text
              x={PAD.left - 6}
              y={y(v) + 4}
              textAnchor="end"
              fontSize="10"
              fill="var(--color-ink)"
            >
              {formatNumber(v)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 6} fontSize="10" fill="var(--color-ink)">
          {formatShortDate(t0)}
        </text>
        <text x={W - PAD.right} y={H - 6} fontSize="10" textAnchor="end" fill="var(--color-ink)">
          {formatShortDate(t1)}
        </text>
        <path
          d={path}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <line
          x1={x(current.date)}
          x2={x(current.date)}
          y1={PAD.top}
          y2={H - PAD.bottom}
          stroke="var(--color-line)"
          strokeOpacity={0.35}
          strokeDasharray="3 3"
        />
        {points.map((p, i) => (
          <circle
            key={p.date}
            cx={x(p.date)}
            cy={y(p.value)}
            r={i === active ? 5.5 : 4}
            fill="var(--color-primary)"
            stroke="var(--color-surface)"
            strokeWidth={2}
          />
        ))}
        {points.map((p, i) => (
          <rect
            key={`hit-${p.date}`}
            x={x(p.date) - step / 2}
            y={0}
            width={step}
            height={H}
            fill="transparent"
            onPointerEnter={() => setActive(i)}
            onClick={() => setActive(i)}
          />
        ))}
      </svg>
    </figure>
  )
}
