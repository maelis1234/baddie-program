import { useEffect, useState } from 'react'
import { applyTheme } from './theme'

export type Skin = 'actuel' | 'carnet' | 'magazine'

export const SKINS: { value: Skin; label: string; hint: string }[] = [
  { value: 'actuel', label: 'Actuel 💅', hint: 'Rose néo-brutaliste, clair ou sombre' },
  { value: 'carnet', label: 'Carnet 📓', hint: 'Papier quadrillé, encre bleue, surligneur' },
  { value: 'magazine', label: 'Magazine 💄', hint: 'Rose poudré, bordeaux, chiffres italiques' },
]

const STORAGE_KEY = 'baddie-skin'

/** Polices propres à chaque style, chargées seulement quand on le choisit. */
const FONTS: Partial<Record<Skin, string>> = {
  carnet:
    'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;800&family=Caveat+Brush&display=swap',
  magazine:
    'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=Hanken+Grotesk:wght@400;500;700&display=swap',
}

export function readSkin(): Skin {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'carnet' || value === 'magazine' || value === 'actuel') return value
  } catch {
    // localStorage indisponible
  }
  return 'actuel'
}

export function applySkin(skin: Skin = readSkin()) {
  const root = document.documentElement
  if (skin === 'actuel') delete root.dataset.skin
  else root.dataset.skin = skin
  applyTheme()
  const href = FONTS[skin]
  if (href && !document.querySelector(`link[data-skin-fonts="${skin}"]`)) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.dataset.skinFonts = skin
    document.head.appendChild(link)
  }
}

export function useSkin() {
  const [skin, setSkin] = useState<Skin>(readSkin)
  useEffect(() => {
    applySkin(skin)
    try {
      localStorage.setItem(STORAGE_KEY, skin)
    } catch {
      // ignoré
    }
  }, [skin])
  return { skin, setSkin }
}
