import { useEffect, useEffectEvent, useRef } from 'react'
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
  const canGoDown = list ? down < value : value - step >= min
  const canGoUp = !list || up > value
  const downHold = useHold(canGoDown, () => onChange(down))
  const upHold = useHold(canGoUp, () => onChange(up))
  const lg = size === 'lg'
  const btn = `touch-manipulation select-none [-webkit-touch-callout:none] border-line bg-surface flex items-center justify-center rounded-button border-2 font-black active:bg-primary-light disabled:opacity-40 ${
    lg ? 'size-11 text-2xl' : 'size-7 text-base'
  }`
  return (
    <div
      className={
        lg ? 'flex w-full items-center justify-between gap-2' : 'flex flex-col items-center gap-1.5'
      }
    >
      <span className={`${lg ? 'text-sm' : 'text-[0.6875rem]'} font-bold`}>{label}</span>
      <div className={`flex items-center ${lg ? 'gap-2' : 'gap-1.5'}`}>
        <button
          type="button"
          className={btn}
          aria-label={`${label} : moins`}
          disabled={!canGoDown}
          {...downHold}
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
          disabled={!canGoUp}
          {...upHold}
        >
          +
        </button>
      </div>
    </div>
  )
}

/** Un toucher avance d'un cran ; rester appuyé fait défiler. */
function useHold(enabled: boolean, action: () => void) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const held = useRef(false)
  const run = useEffectEvent(() => {
    if (enabled) action()
    return enabled
  })
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])
  // Relit la dernière valeur à chaque cran : useEffectEvent ne s'appelle que depuis un effet.
  const tick = useRef<() => void>(undefined)
  useEffect(() => {
    tick.current = () => {
      held.current = true
      // Arrivé au bout, on s'arrête (un bouton désactivé ne signale pas toujours qu'on le relâche).
      if (!run()) return
      timer.current = setTimeout(() => tick.current?.(), 90)
    }
  }, [])
  return {
    onPointerDown: () => {
      stop()
      held.current = false
      timer.current = setTimeout(() => tick.current?.(), 450)
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: () => {
      // Le toucher qui termine un appui long ne compte pas en plus.
      if (held.current) held.current = false
      else action()
    },
  }
}
