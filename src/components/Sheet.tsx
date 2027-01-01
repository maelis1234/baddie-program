import { useEffect, type ReactNode } from 'react'

/** Panneau qui monte du bas de l'écran, par-dessus la séance. */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end lg:justify-center">
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0 bg-black/35"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="border-line bg-surface rounded-t-card lg:rounded-card lg:shadow-brutal relative mx-auto max-h-[80vh] w-full max-w-md overflow-y-auto border-t-2 px-5 pt-3 pb-8 lg:max-w-lg lg:border-[3px] lg:px-6 lg:py-6"
      >
        <div aria-hidden className="bg-line/25 mx-auto mb-3 h-1 w-10 rounded-full lg:hidden" />
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-black"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
