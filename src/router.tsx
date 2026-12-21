import { Outlet, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { BottomNav } from './components/BottomNav'
import { HomePage } from './routes/HomePage'
import { SeancePage } from './routes/SeancePage'
import { ReglagesPage } from './routes/ReglagesPage'
import { ComingSoonPage } from './routes/ComingSoonPage'
import { FinPage } from './routes/FinPage'
import { MesuresPage } from './routes/MesuresPage'
import { NouvelleMesurePage } from './routes/NouvelleMesurePage'
import type { SessionId } from './data/types'

const rootRoute = createRootRoute({
  component: () => (
    <div className="bg-bg text-ink mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex-1">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  ),
})

const routes = [
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/seance',
    validateSearch: (search: Record<string, unknown>): { s?: SessionId } => {
      const s = Number(search.s)
      return s === 1 || s === 2 || s === 3 || s === 4 ? { s } : {}
    },
    component: SeancePage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/fin',
    validateSearch: (search: Record<string, unknown>): { w?: number } => {
      const w = Number(search.w)
      return Number.isInteger(w) && w > 0 ? { w } : {}
    },
    component: FinPage,
  }),
  createRoute({ getParentRoute: () => rootRoute, path: '/reglages', component: ReglagesPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/mesures', component: MesuresPage }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/mesures/nouvelle',
    component: NouvelleMesurePage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/progres',
    component: () => (
      <ComingSoonPage
        title="Mes progrès 📈"
        text="Bientôt ici : tes records et le graphique de chaque exercice 🔥"
      />
    ),
  }),
]

export const router = createRouter({ routeTree: rootRoute.addChildren(routes) })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
