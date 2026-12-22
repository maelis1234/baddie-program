import { useSyncExternalStore } from 'react'

/**
 * Petit carillon de fin de récup (Web Audio, aucun fichier).
 * Sur iPhone, le son doit être « débloqué » par un geste : on appelle
 * unlockSound() au toucher de « Série validée ».
 */
const KEY = 'baddie-sound'
let ctx: AudioContext | undefined
const listeners = new Set<() => void>()

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // stockage indisponible : le réglage vaut pour cette visite seulement
  }
  listeners.forEach((l) => l())
}

export function useSoundEnabled() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    soundEnabled,
    () => true,
  )
}

function context(): AudioContext | undefined {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return undefined
  if (!ctx) {
    // Se mélange à la musique au lieu de la couper (Safari 17+).
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'transient'
    ctx = new AudioContext()
  }
  return ctx
}

/** À appeler dans un geste (toucher) pour que l'iPhone autorise le son plus tard. */
export function unlockSound() {
  if (!soundEnabled()) return
  try {
    const c = context()
    if (c && c.state !== 'running') void c.resume()
  } catch {
    // pas de son possible : tant pis
  }
}

/** Deux notes montantes, douces. */
export function playRestEnd() {
  if (!soundEnabled()) return
  try {
    const c = context()
    if (!c) return
    if (c.state !== 'running') void c.resume()
    const start = c.currentTime + 0.02
    ;[880, 1318.5].forEach((freq, i) => {
      const t = start + i * 0.18
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.5, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      osc.connect(gain).connect(c.destination)
      osc.start(t)
      osc.stop(t + 0.4)
    })
  } catch {
    // pas de son possible : tant pis
  }
}
