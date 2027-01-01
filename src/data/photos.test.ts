import { describe, expect, it } from 'vitest'
import { uniqueExercises } from './program'
import { allAlternatives } from './alternatives'
import { examplePhotos } from './photos'

describe('photos d’exemple', () => {
  it('chaque exercice du programme a son image', () => {
    const without = new Set(['leg-press-pieds-hauts'])
    for (const e of uniqueExercises().filter((e) => !without.has(e.id)))
      expect(examplePhotos(e.id), e.id).toBeDefined()
  })

  it('les fichiers existent bien dans public', () => {
    const files = new Set(Object.keys(import.meta.glob('/public/exercices/*.webp')))
    const ids = [...uniqueExercises(), ...allAlternatives()].map((e) => e.id)
    for (const id of ids) {
      for (const url of examplePhotos(id) ?? []) expect(files.has(`/public${url}`), url).toBe(true)
    }
  })
})
