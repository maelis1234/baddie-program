import { afterEach, describe, expect, it } from 'vitest'
import { BaddieDB } from './db'
import { exportData, importData, isBackup } from './backup'

let counter = 0
const databases: BaddieDB[] = []

function freshDb() {
  const database = new BaddieDB(`test-${counter++}`)
  databases.push(database)
  return database
}

afterEach(async () => {
  for (const database of databases.splice(0)) await database.delete()
})

describe('sauvegarde', () => {
  it('exporte puis restaure toutes les données', async () => {
    const source = freshDb()
    const workoutId = await source.workouts.add({ sessionId: 1, startedAt: 1, endedAt: 2 })
    await source.sets.add({
      workoutId: workoutId as number,
      exerciseId: 'squat-goblet',
      setIndex: 0,
      weightKg: 42.5,
      reps: 10,
      doneAt: 2,
    })
    await source.machineSettings.put({
      exerciseId: 'squat-goblet',
      settings: 'Siège 4',
      currentWeightKg: 42.5,
      updatedAt: 2,
    })
    await source.kore.add({ date: 3 })
    await source.photos.put({
      exerciseId: 'squat-goblet',
      dataUrl: 'data:image/jpeg;base64,AA',
      updatedAt: 3,
    })

    const backup = await exportData(source)
    expect(isBackup(JSON.parse(JSON.stringify(backup)))).toBe(true)

    const target = freshDb()
    await target.measurements.add({ date: 99, waistCm: 70 })
    await importData(target, JSON.parse(JSON.stringify(backup)))

    expect(await target.sets.toArray()).toEqual(await source.sets.toArray())
    expect(await target.machineSettings.get('squat-goblet')).toMatchObject({ settings: 'Siège 4' })
    expect(await target.measurements.count()).toBe(0)
    expect(await target.kore.count()).toBe(1)
    expect(await target.photos.get('squat-goblet')).toMatchObject({
      dataUrl: 'data:image/jpeg;base64,AA',
    })
  })

  it('accepte une ancienne sauvegarde sans photos', async () => {
    const backup = await exportData(freshDb())
    const old = { ...backup, tables: { ...backup.tables, photos: undefined } }
    const json = JSON.parse(JSON.stringify(old))
    expect('photos' in json.tables).toBe(false)
    await expect(importData(freshDb(), json)).resolves.toBeUndefined()
  })

  it('une sauvegarde d’avant le nouveau programme garde le haut du corps en haut du corps', async () => {
    const backup = await exportData(freshDb())
    const old = {
      ...backup,
      version: 1,
      tables: {
        ...backup.tables,
        workouts: [
          { id: 1, sessionId: 1, startedAt: 1, endedAt: 2 },
          { id: 2, sessionId: 2, startedAt: 3, endedAt: 4 },
          { id: 3, sessionId: 3, startedAt: 5, endedAt: 6 },
        ],
      },
    }
    const target = freshDb()
    await importData(target, old)
    expect((await target.workouts.toArray()).map((w) => w.sessionId)).toEqual([2, 1, 3])
  })

  it('refuse un fichier qui n’est pas une sauvegarde', async () => {
    await expect(importData(freshDb(), { hello: 'world' })).rejects.toThrow(
      "Ce fichier n'est pas une sauvegarde Baddie Program.",
    )
  })
})

describe('tout effacer', () => {
  it('vide toutes les tables', async () => {
    const { db } = await import('./db')
    const { clearAllData } = await import('./backup')
    await db.kore.add({ date: 1 })
    await db.measurements.add({ date: 1, waistCm: 70 })
    await clearAllData(db)
    for (const t of db.tables) expect(await t.count()).toBe(0)
  })
})
