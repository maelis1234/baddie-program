import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Stepper } from './Stepper'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function Seconds() {
  const [value, setValue] = useState(60)
  return <Stepper label="Secondes" value={value} step={1} min={1} onChange={setValue} />
}

it('avance de 1 au toucher, et défile si on reste appuyé', () => {
  render(<Seconds />)
  const minus = screen.getByRole('button', { name: 'Secondes : moins' })
  const value = () => Number(screen.getByRole('status').textContent)
  fireEvent.pointerDown(minus)
  fireEvent.pointerUp(minus)
  fireEvent.click(minus)
  expect(value()).toBe(59)

  fireEvent.pointerDown(minus)
  act(() => void vi.advanceTimersByTime(450))
  for (let i = 0; i < 9; i++) act(() => void vi.advanceTimersByTime(90))
  fireEvent.pointerUp(minus)
  fireEvent.click(minus)
  expect(value()).toBe(49)
  act(() => void vi.advanceTimersByTime(1000))
  expect(value()).toBe(49)
})
