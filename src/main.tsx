import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { router } from './router'
import { requestPersistentStorage } from './lib/storage'
import { startPwa } from './lib/pwa'
import { applyTheme } from './lib/theme'
import { startCloud } from './lib/cloud'
import { db } from './db/db'
import './styles.css'

applyTheme()
void requestPersistentStorage()
startPwa()
startCloud()

// Base de données illisible : écran de secours plutôt qu'un chargement sans fin.
db.open().catch((error: unknown) => window.__baddieCrash?.(error))

const root = document.getElementById('root')
if (!root) throw new Error('Élément #root introuvable')

declare global {
  interface Window {
    /** Écran de secours défini dans index.html. */
    __baddieCrash?: (error: unknown) => void
  }
}

createRoot(root, {
  // Une erreur qui ferait tout disparaître affiche l'écran de secours à la place d'une page blanche.
  onUncaughtError: (error) => window.__baddieCrash?.(error),
}).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
