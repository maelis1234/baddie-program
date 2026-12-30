import {
  OPTIONAL_TABLES,
  TABLE_NAMES,
  swapHautBas,
  type BaddieDB,
  type TableName,
  type Workout,
} from './db'

/** 2 : numéros de séance haut du corps (2) et bas du corps (1) échangés. */
export const BACKUP_VERSION = 2

export interface Backup {
  app: 'baddie-program'
  version: number
  exportedAt: string
  tables: Record<TableName, unknown[]>
}

export async function exportData(database: BaddieDB): Promise<Backup> {
  const tables = {} as Record<TableName, unknown[]>
  for (const name of TABLE_NAMES) {
    tables[name] = await database.table(name).toArray()
  }
  return {
    app: 'baddie-program',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tables,
  }
}

export function isBackup(value: unknown): value is Backup {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<Backup>
  return (
    v.app === 'baddie-program' &&
    typeof v.version === 'number' &&
    typeof v.tables === 'object' &&
    v.tables !== null &&
    TABLE_NAMES.every((name) => {
      const rows = (v.tables as Record<string, unknown>)[name]
      return Array.isArray(rows) || (rows === undefined && OPTIONAL_TABLES.includes(name))
    })
  )
}

/** Remplace toutes les données par celles de la sauvegarde. */
export async function importData(database: BaddieDB, backup: unknown): Promise<void> {
  if (!isBackup(backup)) {
    throw new Error("Ce fichier n'est pas une sauvegarde Baddie Program.")
  }
  if (backup.version > BACKUP_VERSION) {
    throw new Error('Cette sauvegarde vient d’une version plus récente de l’appli.')
  }
  const tables = TABLE_NAMES.map((name) => database.table(name))
  await database.transaction('rw', tables, async () => {
    for (const name of TABLE_NAMES) {
      const table = database.table(name)
      await table.clear()
      let rows = backup.tables[name] ?? []
      if (name === 'workouts' && backup.version < 2) {
        rows = (rows as Workout[]).map((w) => ({ ...w, sessionId: swapHautBas(w.sessionId) }))
      }
      await table.bulkPut(rows)
    }
  })
}

export function backupFileName(date = new Date()): string {
  return `baddie-program-sauvegarde-${date.toISOString().slice(0, 10)}.json`
}

/** Efface toutes les données de l'appli (séances, réglages, mesures, Kore). */
export async function clearAllData(database: BaddieDB): Promise<void> {
  await database.transaction(
    'rw',
    TABLE_NAMES.map((name) => database.table(name)),
    async () => {
      await Promise.all(TABLE_NAMES.map((name) => database.table(name).clear()))
    },
  )
}
