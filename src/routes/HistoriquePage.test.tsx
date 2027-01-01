import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { db } from '../db/db'
import { HistoriquePage } from './HistoriquePage'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}))

const start = new Date(2027, 0, 1, 12).getTime()

afterEach(cleanup)

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
  await db.workouts.add({ id: 1, sessionId: 1, startedAt: start, endedAt: start + 3600000 })
  await db.sets.bulkAdd([
    {
      id: 1,
      workoutId: 1,
      exerciseId: 'leg-press',
      setIndex: 0,
      weightKg: 45,
      reps: 12,
      doneAt: 1,
    },
    {
      id: 2,
      workoutId: 1,
      exerciseId: 'leg-press',
      setIndex: 1,
      weightKg: 45,
      reps: 12,
      doneAt: 2,
    },
  ])
})

async function openSecondSet() {
  render(<HistoriquePage />)
  fireEvent.click(await screen.findByRole('button', { name: /Séance 1/ }))
  fireEvent.click(await screen.findByRole('button', { name: /^Série 2 :/ }))
}

it('corrige une série d’une séance passée, sans toucher aux autres', async () => {
  await openSecondSet()
  fireEvent.click(screen.getByRole('button', { name: 'Charge (kg) : plus' }))
  fireEvent.click(screen.getByRole('button', { name: 'Répétitions : moins' }))
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  await waitFor(async () => expect(await db.sets.get(2)).toMatchObject({ weightKg: 46, reps: 11 }))
  expect(await db.sets.get(1)).toMatchObject({ weightKg: 45, reps: 12 })
})

it('demande confirmation avant de supprimer une série', async () => {
  await openSecondSet()
  fireEvent.click(screen.getByRole('button', { name: /Supprimer cette série/ }))
  expect(await db.sets.count()).toBe(2)
  fireEvent.click(screen.getByRole('button', { name: /Touche encore/ }))
  await waitFor(async () => expect(await db.sets.count()).toBe(1))
})

it('change l’exercice en gardant charges et répétitions', async () => {
  await db.sets.clear()
  await db.workouts.update(1, { sessionId: 2 })
  await db.sets.bulkAdd([
    {
      id: 5,
      workoutId: 1,
      exerciseId: 'rowing-un-bras',
      setIndex: 0,
      weightKg: 18,
      reps: 12,
      doneAt: 1,
    },
    {
      id: 6,
      workoutId: 1,
      exerciseId: 'rowing-un-bras',
      setIndex: 1,
      weightKg: 25,
      reps: 12,
      doneAt: 2,
    },
  ])
  const before = await db.sets.toArray()
  render(<HistoriquePage />)
  fireEvent.click(await screen.findByRole('button', { name: /Séance 2/ }))
  fireEvent.click(await screen.findByRole('button', { name: 'Changer Rowing un bras haltère' }))
  fireEvent.click(screen.getByRole('button', { name: /^Seated row/ }))
  await waitFor(async () =>
    expect(await db.sets.toArray()).toEqual(
      before.map((s) => ({ ...s, exerciseId: 'rowing-machine' })),
    ),
  )
  // Et on peut revenir en arrière.
  fireEvent.click(await screen.findByRole('button', { name: /^Changer Seated row/ }))
  fireEvent.click(screen.getByRole('button', { name: /^Rowing un bras/ }))
  await waitFor(async () => expect(await db.sets.toArray()).toEqual(before))
  expect((await db.workouts.get(1))?.swaps).toEqual({ 'rowing-machine': 'rowing-un-bras' })
})
