import { Link } from '@tanstack/react-router'
import { useUpdateAvailable } from '../lib/pwa'
import { NavIcon } from './NavIcon'
import { TABS } from './tabs'

/** Menu de gauche, sur ordinateur uniquement (le téléphone garde la barre du bas). */
export function SideNav() {
  const updateAvailable = useUpdateAvailable()
  return (
    <aside className="border-line bg-surface sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 overflow-y-auto border-r-[3px] px-4 py-8 lg:flex">
      <Link to="/" className="font-display px-3 text-2xl leading-none font-black">
        Baddie
        <br />
        Program <span aria-hidden>💅</span>
      </Link>
      <nav aria-label="Navigation principale" className="flex flex-col gap-2">
        {TABS.map((tab) => {
          const dot = tab.to === '/reglages' && updateAvailable
          return (
            <Link
              key={tab.to}
              to={tab.to}
              activeOptions={{ exact: tab.to === '/' }}
              className="rounded-button flex items-center gap-3 border-2 px-3 py-2.5 text-sm"
              activeProps={{
                className: 'border-line bg-primary text-on-accent shadow-brutal-sm font-black',
              }}
              inactiveProps={{
                className:
                  'border-transparent font-bold hover:border-line hover:bg-primary-light hover:text-on-accent',
              }}
            >
              <NavIcon to={tab.to} className="size-5 shrink-0" />
              <span className="flex-1">{tab.label}</span>
              {dot && (
                <span className="bg-lilac text-on-accent border-line rounded-full border-2 px-1.5 text-[0.625rem] font-black">
                  MAJ
                </span>
              )}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
