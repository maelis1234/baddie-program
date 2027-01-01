import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Backup } from '../db/backup'

const fake = vi.hoisted(() => {
  const rows: { id: number; created_at: string; data: unknown }[] = []
  let onAuth: (event: string, session: unknown) => void = () => undefined
  const from = () => ({
    insert: async ({ data }: { data: unknown }) => {
      rows.push({ id: rows.length + 1, created_at: new Date().toISOString(), data })
      return { error: null }
    },
    select: () => ({
      order: async () => ({
        data: [...rows].reverse().map(({ id, created_at, data }) => ({
          id,
          created_at,
          ...(data as { meta?: object }).meta,
        })),
        error: null,
      }),
      eq: (_: string, id: number) => ({
        single: async () => ({ data: rows.find((r) => r.id === id), error: null }),
      }),
    }),
    delete: () => ({ in: async () => ({ error: null }) }),
  })
  return {
    rows,
    login: () => onAuth('SIGNED_IN', { user: { email: 'moi@exemple.fr' } }),
    client: {
      from,
      auth: { onAuthStateChange: (cb: typeof onAuth) => (onAuth = cb) },
    },
  }
})
vi.mock('./supabase', () => ({ supabase: fake.client }))

import { db } from '../db/db'
import { cancelWorkout, finishWorkout, startWorkout } from '../db/workouts'
import {
  copiesToDelete,
  deviceName,
  keepThisDevice,
  restoreCopy,
  saveToCloud,
  startCloud,
} from './cloud'

startCloud()
fake.login()

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
  fake.rows.length = 0
  localStorage.clear()
})

describe('sauvegarde en ligne', () => {
  it('n’envoie rien si l’appli est vide ou si rien n’a changé', async () => {
    await saveToCloud()
    expect(fake.rows).toHaveLength(0)
    await startWorkout(1)
    await saveToCloud()
    await saveToCloud()
    expect(fake.rows).toHaveLength(1)
  })

  it('envoie une copie toute seule à la fin d’une séance', async () => {
    const id = await startWorkout(1)
    await finishWorkout(id, 20)
    await vi.waitFor(() => expect(fake.rows).toHaveLength(1))
    expect((fake.rows[0]!.data as Backup).tables.workouts).toMatchObject([{ id, phase: 'done' }])
  })

  it('retrouve une séance abandonnée, et garde l’état d’avant la restauration', async () => {
    const id = await startWorkout(1)
    await saveToCloud()
    await cancelWorkout(id)
    const other = await startWorkout(2)
    await restoreCopy(1)
    expect((await db.workouts.toArray()).map((w) => w.id)).toEqual([id])
    expect((fake.rows[1]!.data as Backup).tables.workouts).toMatchObject([{ id: other }])
  })
})

describe('première connexion sur un nouvel appareil', () => {
  /** Une copie du téléphone en ligne, puis un ordinateur avec ses propres données. */
  async function newDevice() {
    const phone = await startWorkout(1)
    await finishWorkout(phone, 20)
    await vi.waitFor(() => expect(fake.rows).toHaveLength(1))
    await vi.waitFor(() => expect(localStorage.length).toBe(1))
    localStorage.clear()
    await db.workouts.clear()
    return { phone, local: await startWorkout(2) }
  }

  it('n’envoie rien tant qu’elle n’a pas choisi', async () => {
    await newDevice()
    await saveToCloud()
    expect(fake.rows).toHaveLength(1)
  })

  it('récupère les données du compte, et reconnaît la copie de sécurité', async () => {
    const { phone } = await newDevice()
    await restoreCopy(1)
    expect((await db.workouts.toArray()).map((w) => w.id)).toEqual([phone])
    expect(fake.rows[1]!.data).toMatchObject({ meta: { safety: true, workouts: 0 } })
    await saveToCloud()
    expect(fake.rows).toHaveLength(2)
  })

  it('garde les données de l’appareil, qui peut ensuite sauvegarder normalement', async () => {
    const { local } = await newDevice()
    await keepThisDevice()
    expect((fake.rows[1]!.data as Backup).tables.workouts).toMatchObject([{ id: local }])
    await db.kore.add({ date: 1 })
    await saveToCloud()
    expect(fake.rows).toHaveLength(3)
  })

  it('reconnaît l’appareil', () => {
    expect(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X)')).toBe('iPhone')
    expect(deviceName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('Mac')
    expect(deviceName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('iPad')
  })
})

describe('ménage des copies', () => {
  const now = new Date(2027, 2, 1, 12).getTime()
  const at = (id: number, daysAgo: number, hour: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - daysAgo)
    d.setHours(hour)
    return { id, created_at: d.toISOString() }
  }

  it('garde les 10 dernières, puis une par jour pendant 60 jours', () => {
    const recent = Array.from({ length: 10 }, (_, i) => at(i + 1, 0, 1 + i))
    const copies = [...recent, at(20, 3, 9), at(21, 3, 18), at(22, 90, 9)]
    expect(copiesToDelete(copies, now)).toEqual([20, 22])
    expect(copiesToDelete(recent, now)).toEqual([])
  })
})
