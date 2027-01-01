import { consistencyGrid, startedWeeks, weekStreak } from '../lib/consistency'
import type { KoreClass, Workout } from '../db/db'
import { Card } from './ui'

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const MONTH = new Intl.DateTimeFormat('fr-FR', { month: 'short' })

/** Une case par jour sur 12 semaines : rose = muscu, lilas = Kore. */
export function ConsistencyCalendar({
  workouts,
  kore,
  now,
}: {
  workouts: Workout[]
  kore: KoreClass[]
  now: number
}) {
  const grid = consistencyGrid(workouts, kore, now)
  const streak = weekStreak(grid)
  const sessions = grid.flat().filter((d) => d.muscu).length
  // La première semaine compte en entier : sinon 2 séances donneraient « 4 par semaine ».
  const pastWeeks = Math.max(
    1,
    startedWeeks(grid).length - 1 + (new Date(now).getDay() === 0 ? 1 : 0.5),
  )
  const average = sessions / pastWeeks
  return (
    <Card className="p-3!">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[0.8125rem] font-black">Ma régularité 🗓️</h2>
        <p className="flex gap-2.5 text-[0.625rem]">
          <span className="flex items-center gap-1">
            <span className="bg-primary size-2 rounded-[2px]" /> Muscu
          </span>
          <span className="flex items-center gap-1">
            <span className="bg-lilac size-2 rounded-[2px]" /> Kore
          </span>
        </p>
      </div>
      <p className="mt-0.5 text-[0.6875rem]">
        {streak >= 2
          ? `🔥 ${streak} semaines d’affilée avec 3 séances ou plus`
          : `${average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} séance${average >= 2 ? 's' : ''} par semaine en moyenne`}
      </p>
      <div className="mt-2 flex gap-1.5">
        <div className="flex flex-col gap-[3px] pt-3.5 text-[0.5rem] font-bold opacity-60">
          {DAYS.map((d, i) => (
            <span key={i} className="flex h-2.5 items-center">
              {d}
            </span>
          ))}
        </div>
        <div className="grid flex-1 auto-cols-fr grid-flow-col grid-rows-[auto_repeat(7,10px)] gap-[3px]">
          {grid.map((week, w) => {
            // Le mois du dimanche : la semaine du 28 décembre au 3 janvier est notée « janv ».
            const month = new Date(week[6]!.date).getMonth()
            const prev = w > 0 ? new Date(grid[w - 1]![6]!.date).getMonth() : -1
            return [
              <span
                key={`m${w}`}
                className="h-2.5 w-0 overflow-visible text-[0.5rem] font-bold whitespace-nowrap opacity-60"
              >
                {month !== prev ? MONTH.format(week[6]!.date).replace('.', '') : ''}
              </span>,
              ...week.map((d) => (
                <span
                  key={d.date}
                  title={new Date(d.date).toLocaleDateString('fr-FR')}
                  className={`relative rounded-[2px] ${
                    d.future
                      ? 'border-line/15 border border-dashed'
                      : d.muscu
                        ? 'bg-primary'
                        : d.kore
                          ? 'bg-lilac'
                          : 'bg-line/8'
                  }`}
                >
                  {d.muscu && d.kore && (
                    <span className="bg-lilac absolute right-px bottom-px size-1 rounded-full" />
                  )}
                </span>
              )),
            ]
          })}
        </div>
      </div>
    </Card>
  )
}
