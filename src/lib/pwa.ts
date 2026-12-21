import { useSyncExternalStore } from 'react'
import { registerSW } from 'virtual:pwa-register'

/**
 * Mises à jour de l'appli installée.
 * Une nouvelle version se télécharge en arrière-plan, puis attend :
 * elle ne s'applique que quand on appuie sur « Mettre à jour ».
 */
let needRefresh = false
let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined
let registration: ServiceWorkerRegistration | undefined
const listeners = new Set<() => void>()

function setNeedRefresh(value: boolean) {
  needRefresh = value
  listeners.forEach((l) => l())
}

export function startPwa() {
  if (!('serviceWorker' in navigator)) return
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh: () => setNeedRefresh(true),
    onRegisteredSW(_url, r) {
      registration = r
      if (!r) return
      // Vérifie à chaque retour dans l'appli, et toutes les heures.
      setInterval(() => void r.update(), 60 * 60 * 1000)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void r.update()
      })
    },
  })
}

/** Cherche une nouvelle version. Renvoie true si une mise à jour est prête. */
export async function checkForUpdate(): Promise<boolean> {
  if (!registration) return needRefresh
  try {
    await registration.update()
  } catch {
    // hors connexion : on garde l'état actuel
  }
  // La nouvelle version met un instant à s'installer.
  await new Promise((r) => setTimeout(r, 2500))
  return needRefresh || !!registration.waiting
}

/** Installe la nouvelle version et recharge l'appli. */
export async function applyUpdate() {
  if (updateSW) await updateSW(true)
  else window.location.reload()
}

export function useUpdateAvailable(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => needRefresh,
  )
}

/** Date de la version installée, lisible. */
export function buildLabel(): string {
  return new Date(__APP_BUILD__).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}
