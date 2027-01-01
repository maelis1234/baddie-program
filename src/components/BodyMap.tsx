import type { Muscle, MuscleMap } from '../data/muscles'

/**
 * Silhouette anatomique simplifiée, de face et de dos.
 * Chaque forme est dessinée pour la moitié gauche (x < 50) puis copiée en miroir.
 */
interface Part {
  d: string
  muscle?: Muscle
  /** Silhouette de fond (pas un muscle). */
  base?: boolean
}

const HEAD = 'M50 4.5c4.8 0 8.5 4.6 8.5 10.5S54.8 25.5 50 25.5 41.5 20.9 41.5 15 45.2 4.5 50 4.5Z'

const BASE: Part[] = [
  { base: true, d: 'M45.5 23.5h4.5V31h-5.5Z' }, // cou
  {
    base: true,
    d: 'M50 29h-5.5c-3.5 2.5-7.5 3.5-11 5.5-3.5 2-4 6.5-3 11.5 1 7 3 14 4 22s-.5 16-2 24c-1 6-.5 12 1 16H50Z',
  }, // buste
  {
    base: true,
    d: 'M33.5 107c-1.5 9-1.5 19-.5 31s2.5 22 3.5 32 1 20 1.5 28c0 4-1.5 7 .5 8.5h8c1-2.5.5-6.5 0-10.5-.5-10 .5-20 1-28 .5-12 1.5-28 2-40l1-10V107Z',
  }, // bassin et jambe
  {
    base: true,
    d: 'M33 35c-5 1-7.5 5-8 11-.5 8-1.5 16-2.5 24-1.5 10-3 20-3.5 28-.5 5-2 9-1 13s4.5 2 5-1 1-8 2-12c1.5-8 3.5-18 4.5-26s2-16 2-24Z',
  }, // bras
]

const FOREARM: Part = {
  d: 'M24.5 74c-2 6-3.5 14-4.2 21 1.2 1.5 2.7 1.5 3.7 0 1.5-7 3-14 4-20-1-1.5-2.5-1.7-3.5-1Z',
}
const DELTOID: Part = {
  muscle: 'epaules',
  d: 'M33.5 34.5c-4.5 1-7.5 5-7.7 11 .2 3.5 1.2 5.5 2.7 6.5 1-4.5 3-9 6.5-12 2-1.5 3-3.5 1.5-5.5Z',
}

const FRONT: Part[] = [
  ...BASE,
  DELTOID,
  {
    muscle: 'pectoraux',
    d: 'M49.3 37c-4.3-1-9.3-.5-12.5 2-2.8 2.5-4 6-3.6 10 1.3 4 5.8 6.5 10.8 6.5 3 0 5-1.5 5.3-3.5Z',
  },
  {
    muscle: 'biceps',
    d: 'M28.5 53.5c-2 2.5-3 7.5-3.5 12.5-.2 3 .5 5 2 5.5 1.5-1.5 2.5-6.5 3.2-11.5.4-3-.2-5.5-1.7-6.5Z',
  },
  FOREARM,
  { muscle: 'abdos', d: 'M43.5 59.5a1.5 1.5 0 0 1 1.5-1.5h4.3v8h-5.8Z' },
  { muscle: 'abdos', d: 'M43.5 68.5h5.8v8h-5.8Z' },
  { muscle: 'abdos', d: 'M43.6 78.5h5.7V87h-5.7Z' },
  { muscle: 'abdos', d: 'M43.8 88.5h5.5V103c-2.8-2-4.8-7-5.5-13Z' },
  {
    muscle: 'obliques',
    d: 'M36 58c2.5 0 5.5 1 6.3 3v23c-1.3 4-3.3 8-5.3 11-1.2-5-.8-13-.5-21 .2-6-1-12-.5-16Z',
  },
  {
    muscle: 'quadriceps',
    d: 'M35 112c-1.5 8-1.5 20 0 32 1 8 3 14 5.5 18 2 0 4-2 5-6 1-10 1.3-22 .5-32-1-6-5-11-11-12Z',
  },
  {
    muscle: 'adducteurs',
    d: 'M47 114c1.5 2 2.3 5 2.2 9-.4 7-1.2 15-2.2 20-.4-8-.6-18-1-25Z',
  },
  { d: 'M38.5 170c-.7 8-.5 18 .5 26h2.5c1-8 1.5-18 1-26Z' }, // tibia
  { muscle: 'mollets', d: 'M43.5 168c2 6 2.5 14 2 22-1-4-1.7-12-2-22Z' },
]

const BACK: Part[] = [
  ...BASE,
  {
    muscle: 'dorsaux',
    d: 'M36.5 44c-1.5 6-1 13 .5 20 1.5 8 4 15 7.5 20 1.5-4 2-12 2-18 0-8-1.5-14-4.5-18-1.5-2-3.5-3.5-5.5-4Z',
  },
  {
    muscle: 'haut-du-dos',
    d: 'M50 26c-2 3-5 5-9 7-3 1.5-4.5 3-4 4.5 4 1 8 3.5 10.5 8.5 1 4 1.8 10 2.5 14Z',
  },
  DELTOID,
  {
    muscle: 'triceps',
    d: 'M28.5 53c-2.3 3-3.5 8-3.7 14 .2 3 1.4 5 2.8 5 1.6-2.5 3-8 3.4-13 .2-3-.7-5-2.5-6Z',
  },
  FOREARM,
  { muscle: 'lombaires', d: 'M45.5 86c1.5-1 3-.5 3.8 0v14c-1.8-1-3.3-4-4-8Z' },
  {
    muscle: 'fessiers',
    d: 'M49.3 104c-5.3-2-11.8-.5-14.5 4-1.8 4-1.3 10 1.2 14 3 3.5 8 4 11.5 2 1.5-2 1.9-6 1.8-10Z',
  },
  {
    muscle: 'ischios',
    d: 'M35.5 127c-1 9 0 19 2 27 1 4 3 7 5 8 2-2 3.5-8 4-16 .5-8 .5-14-.5-18-3.5.5-7.5.5-10.5-1Z',
  },
  {
    muscle: 'mollets',
    d: 'M38 166c-1.5 6-1.2 14 .5 20 1 3 2.5 4 3.5 3.5.5-3.5 1-9.5 1-14.5.5 5 1 11 1.8 14.5 1.2-.5 2-5.5 1.7-11.5-.2-6-1.5-10-3.7-12-1.6-.5-3.3-.5-4.8 0Z',
  },
]

// Couleur pleine (pas de transparence) : les morceaux qui se chevauchent ne foncent pas.
const BASE_FILL = 'fill-[color-mix(in_oklab,var(--line)_9%,var(--color-surface))]'

function fillFor(part: Part, map: MuscleMap) {
  if (part.base) return BASE_FILL
  const level = part.muscle ? (map[part.muscle] ?? 0) : 0
  if (level >= 0.5) return 'fill-primary'
  if (level > 0) return 'fill-primary-light'
  return 'fill-line/15'
}

function Figure({ parts, map, label }: { parts: Part[]; map: MuscleMap; label: string }) {
  return (
    <figure className="flex flex-1 flex-col items-center gap-1">
      <svg viewBox="12 2 76 208" className="h-auto w-full max-w-32" aria-hidden>
        <path d={HEAD} className={BASE_FILL} />
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? 'translate(100 0) scale(-1 1)' : undefined}>
            {parts.map((part, i) => (
              <path
                key={i}
                d={part.d}
                className={`${fillFor(part, map)} ${part.base ? '' : 'stroke-surface'}`}
                strokeWidth={part.base ? 0 : 0.9}
                strokeLinejoin="round"
              />
            ))}
          </g>
        ))}
      </svg>
      <figcaption className="text-[0.6875rem] font-bold">{label}</figcaption>
    </figure>
  )
}

/** Silhouette de face et de dos, muscles travaillés en rose. */
export function BodyMap({ map, className = '' }: { map: MuscleMap; className?: string }) {
  return (
    <div className={`flex gap-2 ${className}`}>
      <Figure parts={FRONT} map={map} label="Face" />
      <Figure parts={BACK} map={map} label="Dos" />
    </div>
  )
}

/** Légende des couleurs de la silhouette. */
export function BodyMapLegend() {
  return (
    <p className="mt-3 flex justify-center gap-4 text-[0.6875rem]">
      <span className="flex items-center gap-1.5">
        <span className="bg-primary size-3 rounded-full" /> Travaille fort
      </span>
      <span className="flex items-center gap-1.5">
        <span className="bg-primary-light size-3 rounded-full" /> Aide
      </span>
    </p>
  )
}
