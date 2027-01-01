import { MUSCLE_LABEL, sessionMuscles } from '../data/muscles'
import type { SessionTemplate } from '../data/types'
import { BodyMap, BodyMapLegend } from './BodyMap'
import { Card } from './ui'

/** Résumé des muscles travaillés par une séance, avec la silhouette. */
export function SessionMuscles({ session }: { session: SessionTemplate }) {
  const { main, extra, map } = sessionMuscles(session)
  const cardio = session.cardio.reduce((n, c) => n + c.minutes, 0)
  return (
    <Card>
      <h2 className="text-[0.8125rem] font-black">Muscles travaillés 🎯</h2>
      <div className="mt-3 flex items-start gap-4">
        <BodyMap map={map} className="w-[46%] shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div>
            <p className="text-[0.6875rem] font-bold">Tu travailles</p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {main.map(({ muscle, intensity }) => (
                <li key={muscle}>
                  <div className="flex justify-between text-xs font-black">
                    <span>{MUSCLE_LABEL[muscle]}</span>
                  </div>
                  <div className="border-line bg-bg mt-0.5 h-2.5 overflow-hidden rounded-full border-2">
                    <div className="bg-primary h-full" style={{ width: `${intensity * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[0.6875rem] font-bold">En plus</p>
            <p className="mt-1 text-xs leading-relaxed">
              {extra.map((l) => MUSCLE_LABEL[l.muscle]).join(', ')}
              {extra.length ? ' · ' : ''}
              Cardio {cardio} min
            </p>
          </div>
        </div>
      </div>
      <BodyMapLegend />
    </Card>
  )
}
