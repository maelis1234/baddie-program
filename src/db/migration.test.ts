import Dexie from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { BaddieDB } from './db'

const NAME = 'test-migration-v3'

afterEach(async () => {
  await Dexie.delete(NAME)
})

describe('mise à jour de la base', () => {
  it('échange les séances 1 et 2 des anciennes séances', async () => {
    const old = new Dexie(NAME)
    old.version(2).stores({
      workouts: '++id, sessionId, startedAt, endedAt',
      sets: '++id, workoutId, exerciseId, [exerciseId+doneAt]',
      machineSettings: 'exerciseId',
      measurements: '++id, date',
      kore: '++id, date',
      photos: 'exerciseId',
    })
    await old.table('workouts').bulkAdd([
      { sessionId: 1, startedAt: 1 },
      { sessionId: 2, startedAt: 2 },
      { sessionId: 4, startedAt: 3 },
    ])
    old.close()

    const db = new BaddieDB(NAME)
    expect((await db.workouts.orderBy('startedAt').toArray()).map((w) => w.sessionId)).toEqual([
      2, 1, 4,
    ])
    db.close()
  })
})
