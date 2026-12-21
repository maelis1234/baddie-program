import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { router } from './router'
import { applySkin } from './lib/skin'
import { requestPersistentStorage } from './lib/storage'
import { startPwa } from './lib/pwa'
import './styles.css'

applySkin()
void requestPersistentStorage()
startPwa()

const root = document.getElementById('root')
if (!root) throw new Error('Élément #root introuvable')

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
