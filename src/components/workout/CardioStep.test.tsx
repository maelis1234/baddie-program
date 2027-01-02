import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { db, type Workout } from '../../db/db'
import { CardioStep } from './CardioStep'

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => vi.fn() }))

afterEach(cleanup)
beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

it('continue à compter après l’objectif, avec pause et fin de séance', async () => {
  // Séance cardio de 40 min, 42 min 30 s déjà faites, chrono en marche.
  const workout: Workout = {
    id: 1,
    sessionId: 4,
    startedAt: Date.now() - 3_000_000,
    phase: 'cardio',
    cardioElapsedMs: 42.5 * 60_000,
    cardioResumedAt: Date.now(),
  }
  await db.workouts.add(workout)
  render(<CardioStep workout={workout} />)
  await waitFor(() => expect(screen.getByRole('timer').textContent).toMatch(/^\+2:3\d$/))
  expect(screen.getByText(/objectif de 40 min atteint/)).toBeTruthy()
  expect(screen.getByText('Total : 42 min 🔥')).toBeTruthy()
  expect(screen.getByRole('button', { name: /Pause/ })).toBeTruthy()
  expect(screen.getByRole('button', { name: /Terminer/ })).toBeTruthy()
})
