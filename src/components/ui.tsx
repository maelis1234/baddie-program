import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Card({
  children,
  hero = false,
  className = '',
}: {
  children: ReactNode
  /** Carte principale de l'écran : bordure épaisse + ombre décalée. */
  hero?: boolean
  className?: string
}) {
  const style = hero ? 'border-[3px] shadow-brutal' : 'border-2'
  return (
    <section className={`border-line bg-surface rounded-card p-4 ${style} ${className}`}>
      {children}
    </section>
  )
}

export const primaryButton =
  'block w-full rounded-button border-[3px] border-line bg-primary px-4 py-2.5 text-center text-base font-black text-on-accent shadow-brutal-sm transition hover:bg-primary-soft active:translate-x-1 active:translate-y-1 active:shadow-none'

export const secondaryButton =
  'block w-full rounded-button border-2 border-line bg-surface px-4 py-2 text-center text-sm font-bold transition hover:bg-primary-light hover:text-on-accent active:translate-x-0.5 active:translate-y-0.5'

export function PrimaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={`${primaryButton} ${props.className ?? ''}`} />
}

export function SecondaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...props} className={`${secondaryButton} ${props.className ?? ''}`} />
  )
}

export function ProgressBar({
  value,
  label,
  smooth = false,
}: {
  value: number
  label?: string
  /** Largeur exacte (pas d'arrondi au pourcent) pour une jauge qui avance en continu. */
  smooth?: boolean
}) {
  const exact = Math.min(1, Math.max(0, value)) * 100
  const pct = Math.round(exact)
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
      className="border-line bg-surface h-8 overflow-hidden rounded-full border-2"
    >
      <div
        className="bg-primary-soft text-on-accent flex h-full items-center justify-end pr-2 text-xs font-black"
        style={{ width: `${smooth ? exact : pct}%` }}
      >
        {pct >= 15 ? `${pct}%` : ''}
      </div>
    </div>
  )
}

export function Pill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={`border-line inline-flex items-center rounded-full border-2 px-2.5 py-1 text-[0.6875rem] font-bold ${
        active ? 'bg-primary text-on-accent font-black' : 'bg-surface'
      }`}
    >
      {children}
    </span>
  )
}

export function Tip({ children }: { children: ReactNode }) {
  return (
    <p className="border-line bg-lilac text-on-accent rounded-card border-2 px-3 py-2 text-xs font-bold">
      {children}
    </p>
  )
}
