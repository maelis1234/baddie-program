import { Link } from '@tanstack/react-router'
import { useUpdateAvailable } from '../lib/pwa'

const TABS = [
  { to: '/', emoji: '🏠', label: 'Accueil' },
  { to: '/seance', emoji: '🏋️‍♀️', label: 'Séance' },
  { to: '/reglages', emoji: '🎛️', label: 'Réglages' },
  { to: '/mesures', emoji: '📏', label: 'Mesures' },
  { to: '/progres', emoji: '📈', label: 'Progrès' },
] as const

export function BottomNav() {
  const updateAvailable = useUpdateAvailable()
  return (
    <nav
      aria-label="Navigation principale"
      className="border-line bg-surface sticky bottom-0 grid grid-cols-5 border-t-4 pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map((tab, i) => (
        <Link
          key={tab.to}
          to={tab.to}
          activeOptions={{ exact: tab.to === '/' }}
          aria-label={
            tab.to === '/reglages' && updateAvailable
              ? `${tab.label}, mise à jour disponible`
              : undefined
          }
          className={`relative flex flex-col items-center gap-0.5 py-3 text-[10px] font-bold ${
            i < TABS.length - 1 ? 'border-line border-r-[3px]' : ''
          }`}
          activeProps={{ className: 'bg-primary font-black text-on-accent' }}
        >
          <span aria-hidden>{tab.emoji}</span>
          {tab.label}
          {tab.to === '/reglages' && updateAvailable && (
            <span
              aria-hidden
              className="border-line bg-primary absolute top-1.5 right-[calc(50%-18px)] size-3 rounded-full border-2"
            />
          )}
        </Link>
      ))}
    </nav>
  )
}
