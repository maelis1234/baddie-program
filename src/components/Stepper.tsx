export function Stepper({
  label,
  value,
  step,
  min = 0,
  format = (v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 }),
  onChange,
}: {
  label: string
  value: number
  step: number
  min?: number
  format?: (value: number) => string
  onChange: (value: number) => void
}) {
  const btn =
    'border-line bg-surface flex size-9 items-center justify-center rounded-button border-2 text-xl font-black active:bg-primary-light disabled:opacity-40'
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[11px] font-bold">{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className={btn}
          aria-label={`${label} : moins`}
          disabled={value - step < min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          −
        </button>
        <output
          aria-live="polite"
          className="font-display min-w-14 text-center text-[28px] font-black"
        >
          {format(value)}
        </output>
        <button
          type="button"
          className={btn}
          aria-label={`${label} : plus`}
          onClick={() => onChange(value + step)}
        >
          +
        </button>
      </div>
    </div>
  )
}
