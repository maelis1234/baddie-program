import { Link } from '@tanstack/react-router'

const TABS = [
  { to: '/', emoji: '🏠', label: 'Accueil' },
  { to: '/seance', emoji: '🏋️‍♀️', label: 'Séance' },
  { to: '/reglages', emoji: '🎛️', label: 'Réglages' },
  { to: '/mesures', emoji: '📏', label: 'Mesures' },
  { to: '/progres', emoji: '📈', label: 'Progrès' },
] as const

export function BottomNav() {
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
          className={`flex flex-col items-center gap-0.5 py-3 text-[10px] font-bold ${
            i < TABS.length - 1 ? 'border-line border-r-[3px]' : ''
          }`}
          activeProps={{ className: 'bg-primary font-black text-on-accent' }}
        >
          <span aria-hidden>{tab.emoji}</span>
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
