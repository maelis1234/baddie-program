import { useRef, useState, type ReactNode } from 'react'

const ACTION_WIDTH = 96

/**
 * Ligne qu'on fait glisser vers la gauche pour révéler un bouton (comme dans Mail).
 * Le glissement ne supprime rien tout seul : il faut toucher le bouton.
 */
export function SwipeRow({
  children,
  actionLabel,
  onAction,
}: {
  children: ReactNode
  actionLabel: string
  onAction: () => void
}) {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; base: number; horizontal?: boolean } | undefined>(
    undefined,
  )
  const moved = useRef(false)
  const open = offset <= -ACTION_WIDTH / 2

  return (
    <div className="relative overflow-hidden">
      <button
        type="button"
        onClick={() => {
          setOffset(0)
          onAction()
        }}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        className="bg-primary text-on-accent absolute inset-y-0 right-0 font-black"
        style={{ width: ACTION_WIDTH }}
      >
        {actionLabel}
      </button>
      <div
        className="bg-surface relative touch-pan-y"
        style={{
          transform: `translateX(${offset}px)`,
          transition: dragging ? 'none' : 'transform 180ms ease-out',
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return
          drag.current = { x: e.clientX, y: e.clientY, base: offset }
          moved.current = false
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          const dy = e.clientY - d.y
          if (d.horizontal === undefined) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
            // Le premier mouvement décide : vertical = on laisse défiler la liste.
            d.horizontal = Math.abs(dx) > Math.abs(dy)
            if (!d.horizontal) {
              drag.current = undefined
              return
            }
            e.currentTarget.setPointerCapture(e.pointerId)
            setDragging(true)
          }
          moved.current = true
          setOffset(Math.min(0, Math.max(-ACTION_WIDTH * 1.3, d.base + dx)))
        }}
        onPointerUp={() => {
          if (drag.current?.horizontal) setOffset(open ? -ACTION_WIDTH : 0)
          drag.current = undefined
          setDragging(false)
        }}
        onPointerCancel={() => {
          drag.current = undefined
          setDragging(false)
          setOffset(0)
        }}
        onClickCapture={(e) => {
          // Un glissement n'est pas un toucher ; et un toucher sur une ligne ouverte la referme.
          if (moved.current) {
            e.preventDefault()
            e.stopPropagation()
            moved.current = false
          } else if (offset !== 0) {
            e.preventDefault()
            e.stopPropagation()
            setOffset(0)
          }
        }}
      >
        {children}
      </div>
    </div>
  )
}
