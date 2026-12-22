import type { Muscle, MuscleMap } from '../data/muscles'

type Shape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'path'; d: string }

interface Part {
  muscle?: Muscle
  shape: Shape
}

const rect = (x: number, y: number, w: number, h: number, r: number): Shape => ({
  kind: 'rect',
  x,
  y,
  w,
  h,
  r,
})
const ellipse = (cx: number, cy: number, rx: number, ry: number): Shape => ({
  kind: 'ellipse',
  cx,
  cy,
  rx,
  ry,
})
const path = (d: string): Shape => ({ kind: 'path', d })

/** Les deux côtés d'un même morceau, en miroir autour de x = 60. */
function pair(muscle: Muscle | undefined, make: (mirror: boolean) => Shape): Part[] {
  return [
    { muscle, shape: make(false) },
    { muscle, shape: make(true) },
  ]
}
const mx = (x: number, w: number, mirror: boolean) => (mirror ? 120 - x - w : x)
const mc = (cx: number, mirror: boolean) => (mirror ? 120 - cx : cx)

const HEAD: Part[] = [{ shape: ellipse(60, 17, 10, 12) }, { shape: rect(55, 28, 10, 8, 2) }]

const LIMBS_NEUTRAL: Part[] = [
  ...pair(undefined, (m) => rect(mx(24, 10, m), 84, 10, 30, 5)), // avant-bras
  ...pair(undefined, (m) => ellipse(mc(29, m), 119, 5, 5)), // mains
  ...pair(undefined, (m) => ellipse(mc(50, m), 220, 6, 4)), // pieds
]

const FRONT: Part[] = [
  ...HEAD,
  ...pair('epaules', (m) => ellipse(mc(37, m), 46, 9, 8)),
  ...pair('pectoraux', (m) => rect(mx(44, 15, m), 39, 15, 21, 5)),
  { muscle: 'abdos', shape: rect(49, 62, 22, 37, 5) },
  ...pair('obliques', (m) => rect(mx(42, 6, m), 62, 6, 33, 3)),
  ...pair('biceps', (m) => rect(mx(26, 11, m), 55, 11, 26, 5.5)),
  ...LIMBS_NEUTRAL,
  { shape: rect(43, 100, 34, 14, 6) }, // bassin
  ...pair('quadriceps', (m) => rect(mx(43, 12, m), 116, 12, 50, 6)),
  ...pair('adducteurs', (m) => rect(mx(55.5, 4, m), 118, 4, 34, 2)),
  ...pair(undefined, (m) => rect(mx(45, 10, m), 170, 10, 44, 5)), // tibias
]

const BACK: Part[] = [
  ...HEAD,
  ...pair('dorsaux', (m) =>
    path(m ? 'M76 52 L62 62 L62 88 L72 84 L78 66 Z' : 'M44 52 L58 62 L58 88 L48 84 L42 66 Z'),
  ),
  { muscle: 'haut-du-dos', shape: path('M53 34 L67 34 L80 44 L72 57 L60 63 L48 57 L40 44 Z') },
  ...pair('epaules', (m) => ellipse(mc(37, m), 46, 9, 8)),
  { muscle: 'lombaires', shape: rect(50, 88, 20, 13, 4) },
  ...pair('triceps', (m) => rect(mx(26, 11, m), 55, 11, 26, 5.5)),
  ...LIMBS_NEUTRAL,
  { shape: rect(43, 101, 34, 12, 6) }, // bassin
  ...pair('fessiers', (m) => ellipse(mc(51.5, m), 113, 9.5, 11)),
  ...pair('ischios', (m) => rect(mx(43, 15, m), 126, 15, 41, 7)),
  ...pair(undefined, (m) => rect(mx(45, 10, m), 170, 10, 44, 5)),
  ...pair('mollets', (m) => ellipse(mc(50, m), 186, 6.5, 14)),
]

function ShapeEl({ shape, ...props }: { shape: Shape } & React.SVGProps<SVGElement>) {
  const p = props as React.SVGProps<never>
  if (shape.kind === 'rect')
    return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.r} {...p} />
  if (shape.kind === 'ellipse')
    return <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} {...p} />
  return <path d={shape.d} strokeLinejoin="round" {...p} />
}

function Figure({ parts, map, label }: { parts: Part[]; map: MuscleMap; label: string }) {
  return (
    <figure className="flex flex-1 flex-col items-center gap-1">
      <svg viewBox="0 0 120 230" className="h-auto w-full max-w-36" aria-hidden>
        {parts.map((part, i) => {
          const level = part.muscle ? (map[part.muscle] ?? 0) : 0
          const cls =
            level >= 0.5
              ? 'fill-primary'
              : level > 0
                ? 'fill-primary-light'
                : part.muscle
                  ? 'fill-surface'
                  : 'fill-bg'
          return (
            <ShapeEl
              key={i}
              shape={part.shape}
              className={`stroke-line ${cls}`}
              strokeWidth={1.6}
            />
          )
        })}
      </svg>
      <figcaption className="text-[11px] font-bold">{label}</figcaption>
    </figure>
  )
}

/** Silhouette de face et de dos, muscles travaillés en rose. */
export function BodyMap({ map, className = '' }: { map: MuscleMap; className?: string }) {
  return (
    <div className={`flex gap-3 ${className}`}>
      <Figure parts={FRONT} map={map} label="Face" />
      <Figure parts={BACK} map={map} label="Dos" />
    </div>
  )
}

/** Légende des couleurs de la silhouette. */
export function BodyMapLegend() {
  return (
    <p className="mt-3 flex justify-center gap-4 text-[11px]">
      <span className="flex items-center gap-1.5">
        <span className="border-line bg-primary size-3 rounded-full border-2" /> Travaille fort
      </span>
      <span className="flex items-center gap-1.5">
        <span className="border-line bg-primary-light size-3 rounded-full border-2" /> Aide
      </span>
    </p>
  )
}
