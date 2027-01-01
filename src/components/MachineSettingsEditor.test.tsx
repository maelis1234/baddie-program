import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { db } from '../db/db'
import { getSession } from '../data/program'
import { MachineSettingsEditor } from './MachineSettingsEditor'

const legPress = getSession(1).exercises.find((e) => e.id === 'leg-press')!
const saved = () => db.machineSettings.get('leg-press')

beforeEach(async () => {
  await db.machineSettings.clear()
  await db.machineSettings.put({
    exerciseId: 'leg-press',
    settings: 'siège 4',
    currentWeightKg: 49,
    updatedAt: 1,
  })
})
afterEach(cleanup)

async function open() {
  render(<MachineSettingsEditor exercise={legPress} setting={await saved()} />)
  return screen.getByLabelText('Poids disponibles (kg)')
}

it('garde les poids sans appuyer sur Enregistrer, et sans toucher au reste', async () => {
  const input = await open()
  fireEvent.change(input, { target: { value: '45' } })
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter +' }))
  fireEvent.change(input, { target: { value: '49' } })
  fireEvent.blur(input)
  cleanup()
  await waitFor(async () =>
    expect(await saved()).toMatchObject({
      availableWeights: [45, 49],
      settings: 'siège 4',
      currentWeightKg: 49,
    }),
  )
})

it('prend en compte un poids tapé mais pas ajouté', async () => {
  const input = await open()
  fireEvent.change(input, { target: { value: '54' } })
  fireEvent.click(screen.getByRole('button', { name: /Enregistrer/ }))
  await waitFor(async () => expect((await saved())?.availableWeights).toEqual([54]))
})
