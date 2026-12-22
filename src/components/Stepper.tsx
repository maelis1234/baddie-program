import { stepWeight } from '../lib/weights'

export function Stepper({
  label,
  value,
  step,
  min = 0,
  format = (v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 }),
  onChange,
  size = 'md',
  values,
}: {
  label: string
  value: number
  step: number
  min?: number
  format?: (value: number) => string
  onChange: (value: number) => void
  /** lg : pendant la séance, pour lire les chiffres de loin. */
  size?: 'md' | 'lg'
  /** Valeurs possibles (poids d'une machine) : − et + sautent de l'une à l'autre. */
  values?: number[]
}) {
  const list = values?.length ? values : undefined
  const down = list ? stepWeight(value, -1, list) : Math.max(min, value - step)
  const up = list ? stepWeight(value, 1, list) : value + step
  const lg = size === 'lg'
  const btn = `border-line bg-surface flex items-center justify-center rounded-button border-2 font-black active:bg-primary-light disabled:opacity-40 ${
    lg ? 'size-11 text-2xl' : 'size-7 text-base'
  }`
  return (
    <div
      className={
        lg ? 'flex w-full items-center justify-between gap-2' : 'flex flex-col items-center gap-1.5'
      }
    >
      <span className={`${lg ? 'text-sm' : 'text-[11px]'} font-bold`}>{label}</span>
      <div className={`flex items-center ${lg ? 'gap-2' : 'gap-1.5'}`}>
        <button
          type="button"
          className={btn}
          aria-label={`${label} : moins`}
          disabled={list ? down >= value : value - step < min}
          onClick={() => onChange(down)}
        >
          −
        </button>
        <output
          aria-live="polite"
          className={`font-display text-center font-black ${lg ? 'min-w-24 text-5xl' : 'min-w-12 text-2xl'}`}
        >
          {format(value)}
        </output>
        <button
          type="button"
          className={btn}
          aria-label={`${label} : plus`}
          disabled={!!list && up <= value}
          onClick={() => onChange(up)}
        >
          +
        </button>
      </div>
    </div>
  )
}
