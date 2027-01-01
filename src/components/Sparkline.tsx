/** Petite courbe de progression, sans axes : la tendance d'un coup d'œil. */
export function Sparkline({
  values,
  width = 88,
  height = 30,
}: {
  values: number[]
  width?: number
  height?: number
}) {
  if (values.length < 2) {
    return (
      <span className="text-[0.625rem] font-bold opacity-70" style={{ width }}>
        1re séance
      </span>
    )
  }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pad = 4
  const x = (i: number) => pad + (i / (values.length - 1)) * (width - pad * 2)
  const y = (v: number) => height - pad - ((v - min) / span) * (height - pad * 2)
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  const last = values.length - 1
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden
      className="shrink-0"
    >
      <path
        d={d}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx={x(last)}
        cy={y(values[last]!)}
        r={3.5}
        fill="var(--color-primary)"
        stroke="var(--color-surface)"
        strokeWidth={1.5}
      />
    </svg>
  )
}
