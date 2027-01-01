import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { HoldTimer } from './HoldTimer'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const wait = (s: number) => act(() => vi.advanceTimersByTimeAsync(s * 1000))
const start = () => fireEvent.click(screen.getByRole('button', { name: /compte à rebours/ }))

it('décompte chaque côté, puis note l’objectif tout seul', async () => {
  const onStop = vi.fn()
  render(<HoldTimer target={45} perSide onStop={onStop} />)
  start()
  await wait(5.1)
  expect(screen.getByRole('timer').textContent).toBe('0:40')
  expect(screen.getByText('Côté gauche')).toBeTruthy()
  await wait(50)
  expect(screen.getByRole('timer').textContent).toBe('0:35')
  expect(screen.getByText(/Côté droit/)).toBeTruthy()
  expect(onStop).not.toHaveBeenCalled()
  await wait(36)
  expect(onStop).toHaveBeenCalledExactlyOnceWith(45)
})

it('note le temps tenu si on arrête avant la fin', async () => {
  const onStop = vi.fn()
  render(<HoldTimer target={60} onStop={onStop} />)
  start()
  await wait(32.5)
  fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
  await wait(60)
  expect(onStop).toHaveBeenCalledExactlyOnceWith(32)
})
