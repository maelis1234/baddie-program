import { Link, useRouterState } from '@tanstack/react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { getActiveWorkout } from '../db/workouts'
import { useUpdateAvailable } from '../lib/pwa'
import { NavIcon } from './NavIcon'

const TABS = [
  { to: '/', label: 'Accueil' },
  { to: '/seance', label: 'Séance' },
  { to: '/reglages', label: 'Réglages' },
  { to: '/mesures', label: 'Mesures' },
  { to: '/progres', label: 'Progrès' },
] as const

/** Barre flottante : des icônes, et le nom de l'onglet actif dans une pastille rose. */
export function BottomNav() {
  const updateAvailable = useUpdateAvailable()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const active = useLiveQuery(() => getActiveWorkout())
  // Mode séance : pas de menu pendant une séance en cours, pour rester concentrée.
  if (pathname === '/seance' && active) return null
  return (
    <nav
      aria-label="Navigation principale"
      className="sticky bottom-0 px-4 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      <div className="border-line bg-surface shadow-brutal-sm flex items-center justify-between rounded-full border-2 p-1.5">
        {TABS.map((tab) => {
          const dot = tab.to === '/reglages' && updateAvailable
          return (
            <Link
              key={tab.to}
              to={tab.to}
              activeOptions={{ exact: tab.to === '/' }}
              aria-label={dot ? `${tab.label}, mise à jour disponible` : tab.label}
              className="relative flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold"
              activeProps={{ className: 'bg-primary text-on-accent font-black' }}
            >
              {({ isActive }) => (
                <>
                  <NavIcon to={tab.to} className="size-5" />
                  {isActive && <span aria-hidden>{tab.label}</span>}
                  {dot && (
                    <span
                      aria-hidden
                      className="border-surface bg-primary absolute top-1.5 right-2 size-2.5 rounded-full border-2"
                    />
                  )}
                </>
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
