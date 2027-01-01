import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Backup } from '../db/backup'

const fake = vi.hoisted(() => {
  type Data = { meta?: { device?: string; workouts?: number; safety?: boolean }; tables: object }
  const rows: { id: number; created_at: string; data: Data }[] = []
  let onAuth: (event: string, session: unknown) => void = () => undefined
  let nextId = 1
  /** Comme jsonb : l'ordre des champs n'est pas conservé. */
  const shuffle = (v: unknown): unknown =>
    Array.isArray(v)
      ? v.map(shuffle)
      : v && typeof v === 'object'
        ? Object.fromEntries(
            Object.entries(v)
              .reverse()
              .map(([k, x]) => [k, shuffle(x)]),
          )
        : v
  const from = () => ({
    insert: ({ data }: { data: unknown }) => ({
      select: () => ({
        single: async () => {
          const id = nextId++
          const json = JSON.parse(JSON.stringify(data)) as unknown
          rows.push({ id, created_at: new Date().toISOString(), data: shuffle(json) as Data })
          return { data: { id }, error: null }
        },
      }),
    }),
    select: () => ({
      order: async () => ({
        data: [...rows]
          .reverse()
          .map(({ id, created_at, data }) => ({ id, created_at, ...data.meta })),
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
    client: { from, auth: { onAuthStateChange: (cb: typeof onAuth) => (onAuth = cb) } },
  }
})
vi.mock('./supabase', () => ({ supabase: fake.client }))

import { renderHook } from '@testing-library/react'
import { db } from '../db/db'
import { exportData, importData } from '../db/backup'
import { cancelWorkout, finishWorkout, startWorkout } from '../db/workouts'
import {
  copiesToDelete,
  deviceName,
  keepThisDevice,
  restoreCopy,
  startCloud,
  syncNow,
  useCloud,
} from './cloud'

startCloud()
fake.login()
const choice = () => renderHook(() => useCloud()).result.current.choice
const ids = async () => (await db.workouts.toArray()).map((w) => w.id)

beforeEach(async () => {
  await syncNow()
  await Promise.all(db.tables.map((t) => t.clear()))
  fake.rows.length = 0
  localStorage.clear()
  await syncNow()
})

async function doWorkout(session: 1 | 2 = 1) {
  const id = await startWorkout(session)
  await finishWorkout(id, 20)
  return id
}

/** Change d'appareil : garde de côté les données et la mémoire de synchro de celui-ci. */
async function switchDevice(to?: { data: Backup; storage: [string, string][] }) {
  const saved = { data: await exportData(db), storage: Object.entries({ ...localStorage }) }
  localStorage.clear()
  if (to) {
    await importData(db, to.data)
    to.storage.forEach(([k, v]) => localStorage.setItem(k, v))
  } else {
    await Promise.all(db.tables.map((t) => t.clear()))
  }
  return saved as { data: Backup; storage: [string, string][] }
}

describe('synchronisation', () => {
  it('n’envoie rien si l’appli est vide ou si rien n’a changé', async () => {
    expect(fake.rows).toHaveLength(0)
    await doWorkout()
    await syncNow()
    await syncNow()
    expect(fake.rows).toHaveLength(1)
  })

  it('fait suivre les changements dans les deux sens', async () => {
    const first = await doWorkout()
    await syncNow()
    const phone = await switchDevice()
    await syncNow() // ordinateur vide : il récupère tout
    expect(await ids()).toEqual([first])
    const second = await doWorkout(2)
    await syncNow()
    expect(fake.rows).toHaveLength(2)
    await switchDevice(phone)
    await syncNow()
    expect(await ids()).toEqual([first, second])
    expect(choice()).toBeUndefined()
    await syncNow()
    expect(fake.rows).toHaveLength(2)
  })

  it('demande quoi garder si les deux appareils ont changé, sans rien écraser', async () => {
    const first = await doWorkout()
    await syncNow()
    const phone = await switchDevice()
    await syncNow()
    await doWorkout(2)
    await syncNow()
    await switchDevice(phone)
    await db.kore.add({ date: 1 })
    await syncNow()
    expect(choice()).toMatchObject({
      reason: 'conflict',
      copy: { workouts: 2 },
      localWorkouts: 1,
    })
    expect(await ids()).toEqual([first])
    expect(fake.rows).toHaveLength(2)
    await keepThisDevice()
    expect(choice()).toBeUndefined()
    expect(fake.rows).toHaveLength(3)
  })

  it('suit une séance en cours sur l’autre appareil, mais ne l’efface pas sans demander', async () => {
    const id = await startWorkout(1)
    await syncNow()
    const phone = await switchDevice()
    await syncNow()
    const computer = await switchDevice(phone)
    await finishWorkout(id, 20)
    await syncNow()
    const phoneDone = await switchDevice(computer)
    await syncNow()
    expect(choice()).toBeUndefined()
    expect((await db.workouts.get(id))?.phase).toBe('done')

    const active = await startWorkout(2)
    await syncNow()
    const computerActive = await switchDevice(phoneDone)
    await syncNow()
    await cancelWorkout(active)
    await syncNow()
    await switchDevice(computerActive)
    await syncNow()
    expect(choice()?.reason).toBe('conflict')
    expect(await ids()).toEqual([id, active])
  })
})

describe('premier passage sur un appareil', () => {
  async function otherDevice() {
    const phone = await doWorkout()
    await syncNow()
    await switchDevice()
    return { phone, local: await startWorkout(2) }
  }

  it('demande avant d’envoyer, puis récupère les données du compte', async () => {
    const { phone } = await otherDevice()
    await syncNow()
    expect(choice()).toMatchObject({ reason: 'first', copy: { workouts: 1 }, localWorkouts: 0 })
    expect(fake.rows).toHaveLength(1)
    await restoreCopy(choice()!.copy.id)
    expect(await ids()).toEqual([phone])
    // Les données remplacées sont à l'abri, mais ne comptent pas comme la dernière version.
    expect(fake.rows[1]!.data.meta).toMatchObject({ safety: true })
    await syncNow()
    expect(await ids()).toEqual([phone])
    expect(fake.rows).toHaveLength(2)
  })

  it('reconnaît un appareil qui a déjà les mêmes données', async () => {
    await doWorkout()
    await syncNow()
    localStorage.clear()
    await syncNow()
    expect(choice()).toBeUndefined()
    expect(fake.rows).toHaveLength(1)
  })
})

describe('restauration', () => {
  it('retrouve une séance abandonnée, et les autres appareils suivent', async () => {
    const id = await startWorkout(1)
    await syncNow()
    const old = fake.rows[0]!.id
    const other = await switchDevice()
    await switchDevice(other)
    await cancelWorkout(id)
    await doWorkout(2)
    await syncNow()
    await restoreCopy(old)
    expect(await ids()).toEqual([id])
    await syncNow()
    expect(await ids()).toEqual([id])
    await switchDevice()
    await syncNow()
    expect(await ids()).toEqual([id])
  })
})

it('reconnaît l’appareil', () => {
  expect(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X)')).toBe('iPhone')
  expect(deviceName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('Mac')
  expect(deviceName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('iPad')
})

describe('ménage des copies', () => {
  const now = new Date(2027, 2, 1, 23).getTime()
  const at = (id: number, daysAgo: number, hour: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - daysAgo)
    d.setHours(hour)
    return { id, created_at: d.toISOString() }
  }

  it('garde les 20 dernières, puis une par jour pendant 60 jours', () => {
    const recent = Array.from({ length: 20 }, (_, i) => at(i + 1, 0, 1 + i))
    expect(copiesToDelete([...recent, at(30, 3, 9), at(31, 3, 18), at(32, 90, 9)], now)).toEqual([
      30, 32,
    ])
    expect(copiesToDelete(recent, now)).toEqual([])
  })
})
