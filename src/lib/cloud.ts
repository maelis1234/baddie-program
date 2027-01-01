import { useSyncExternalStore } from 'react'
import { liveQuery } from 'dexie'
import { db, type Workout } from '../db/db'
import { exportData, importData, type Backup } from '../db/backup'
import { supabase } from './supabase'

/**
 * Sauvegarde en ligne. Le téléphone reste la référence : on envoie une copie complète
 * des données quand elles ont changé, et on garde plusieurs copies pour revenir en arrière.
 */
const TABLE = 'sauvegardes'
const SIGNATURE_KEY = 'baddie-cloud-signature'
/** Délai minimum entre deux envois automatiques. */
const MIN_DELAY_MS = 60_000
const KEEP_RECENT = 10
const KEEP_DAYS = 60

export interface CloudCopy {
  id: number
  created_at: string
  /** Appareil qui a envoyé la copie (absent sur les toutes premières copies). */
  device?: string | null
  /** Nombre de séances terminées dans la copie. */
  workouts?: number | null
  /** Copie de sécurité, faite juste avant une restauration. */
  safety?: boolean | null
}

/** Premier passage sur cet appareil alors que le compte contient déjà des données. */
export interface DeviceChoice {
  copy: CloudCopy
  /** Nombre de séances terminées sur cet appareil. */
  localWorkouts: number
}

export interface CloudState {
  /** Faux si Supabase n'est pas configuré. */
  available: boolean
  /** Faux tant qu'on ne sait pas si elle est connectée. */
  ready: boolean
  email?: string
  lastSavedAt?: number
  saving: boolean
  error?: string
  /** Tant qu'elle n'a pas choisi, rien n'est envoyé depuis cet appareil. */
  choice?: DeviceChoice
}

let state: CloudState = { available: !!supabase, ready: !supabase, saving: false }
const listeners = new Set<() => void>()

function setState(changes: Partial<CloudState>) {
  state = { ...state, ...changes }
  listeners.forEach((l) => l())
}

export function useCloud(): CloudState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

function client() {
  if (!supabase) throw new Error('La sauvegarde en ligne n’est pas configurée.')
  return supabase
}

function toMessage(error: unknown): string {
  const e = error as { message?: string; code?: string } | null
  const text = e?.message ?? ''
  if (e?.code === 'invalid_credentials' || /invalid login/i.test(text))
    return 'E-mail ou mot de passe incorrect.'
  if (e?.code === 'email_not_confirmed')
    return 'Ton e-mail n’est pas encore confirmé dans Supabase.'
  if (e?.code === '42P01' || e?.code === 'PGRST205')
    return 'La table « sauvegardes » n’existe pas encore dans Supabase.'
  if (e?.code === '42501')
    return 'Supabase refuse l’accès à la table : vérifie les règles (policies).'
  if (/invalid api key/i.test(text)) return 'La clé Supabase n’est pas la bonne dans Vercel.'
  if (/fetch|network|load failed/i.test(text)) return 'Pas de connexion à Supabase pour le moment.'
  return text || 'La sauvegarde en ligne n’a pas marché.'
}

/** Empreinte courte des données, pour n'envoyer une copie que si quelque chose a changé. */
export function signatureOf(backup: Backup): string {
  const text = JSON.stringify(backup.tables)
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return `${text.length}-${(h >>> 0).toString(36)}`
}

function readSignature(): string | null {
  try {
    return localStorage.getItem(SIGNATURE_KEY)
  } catch {
    return null
  }
}

function writeSignature(value: string | null) {
  try {
    if (value === null) localStorage.removeItem(SIGNATURE_KEY)
    else localStorage.setItem(SIGNATURE_KEY, value)
  } catch {
    // stockage indisponible : on enverra simplement une copie de plus
  }
}

/** « iPhone », « Mac »… pour reconnaître d'où vient une copie. */
export function deviceName(userAgent: string, touchPoints = 0): string {
  if (/iPhone/.test(userAgent)) return 'iPhone'
  // Un iPad récent se présente comme un Mac, mais avec un écran tactile.
  if (/iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'iPad'
  if (/Android/.test(userAgent)) return 'Android'
  if (/Macintosh/.test(userAgent)) return 'Mac'
  if (/Windows/.test(userAgent)) return 'PC Windows'
  return 'Ordinateur'
}

function countFinished(backup: Backup): number {
  return (backup.tables.workouts as Workout[]).filter((w) => !!w.endedAt).length
}

/** Copies à supprimer : on garde les 10 dernières, puis la dernière de chaque jour pendant 60 jours. */
export function copiesToDelete(copies: CloudCopy[], now = Date.now()): number[] {
  const sorted = [...copies].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  const days = new Set<string>()
  return sorted
    .filter((copy, i) => {
      const date = new Date(copy.created_at)
      const day = date.toDateString()
      const lastOfDay = !days.has(day)
      days.add(day)
      const recent = now - date.getTime() < KEEP_DAYS * 24 * 3600 * 1000
      return i >= KEEP_RECENT && !(lastOfDay && recent)
    })
    .map((copy) => copy.id)
}

/** Les copies en ligne, de la plus récente à la plus ancienne. */
export async function listCopies(): Promise<CloudCopy[]> {
  const { data, error } = await client()
    .from(TABLE)
    .select(
      'id, created_at, device:data->meta->device, workouts:data->meta->workouts, safety:data->meta->safety',
    )
    .order('created_at', { ascending: false })
  if (error) throw new Error(toMessage(error), { cause: error })
  return data as CloudCopy[]
}

async function upload(backup: Backup, safety = false) {
  const meta = {
    device: deviceName(navigator.userAgent, navigator.maxTouchPoints),
    workouts: countFinished(backup),
    safety,
  }
  const { error } = await client()
    .from(TABLE)
    .insert({ data: { ...backup, meta } })
  if (error) throw new Error(toMessage(error), { cause: error })
  writeSignature(signatureOf(backup))
  setState({ lastSavedAt: Date.now(), error: undefined })
  // Le ménage est secondaire : s'il échoue, la copie est quand même enregistrée.
  try {
    const old = copiesToDelete(await listCopies())
    if (old.length) await client().from(TABLE).delete().in('id', old)
  } catch {
    // on réessaiera à la prochaine copie
  }
}

/**
 * Peut-on envoyer les données de cet appareil ? Oui s'il a déjà été relié au compte, ou si le
 * compte est vide. Sinon on demande d'abord quelles données garder.
 */
async function isDeviceLinked(): Promise<boolean> {
  if (readSignature() !== null) return true
  const copies = await listCopies()
  const copy = copies.find((c) => !c.safety) ?? copies[0]
  if (!copy) return true
  const localWorkouts = countFinished(await exportData(db))
  setState({ choice: { copy, localWorkouts }, error: undefined })
  return false
}

/** Garde les données de cet appareil : elles deviennent la dernière copie du compte. */
export async function keepThisDevice(): Promise<void> {
  await saveToCloud({ force: true })
  if (!state.error) setState({ choice: undefined })
}

let running: Promise<void> | undefined
let lastAttempt = 0

/** Envoie une copie. En automatique : seulement si les données ont changé et ne sont pas vides. */
export async function saveToCloud({ force = false } = {}): Promise<void> {
  if (!supabase || !state.email) return
  if (running) {
    await running
    if (!force) return
  }
  running = (async () => {
    setState({ saving: true, error: undefined })
    try {
      if (!force && !(await isDeviceLinked())) return
      const backup = await exportData(db)
      // Jamais de copie automatique d'une appli vide : elle ne sert à rien.
      const empty = backup.tables.workouts.length === 0
      if (!force && (empty || signatureOf(backup) === readSignature())) return
      await upload(backup)
    } catch (e) {
      setState({ error: toMessage(e) })
    } finally {
      setState({ saving: false })
    }
  })()
  try {
    await running
  } finally {
    running = undefined
  }
}

function autoSave(now = Date.now()) {
  if (now - lastAttempt < MIN_DELAY_MS) return
  lastAttempt = now
  void saveToCloud()
}

/** Remplace les données du téléphone par une copie, après avoir mis l'état actuel à l'abri. */
export async function restoreCopy(id: number): Promise<void> {
  const current = await exportData(db)
  if (current.tables.workouts.length > 0 && signatureOf(current) !== readSignature()) {
    await upload(current, true)
  }
  const { data, error } = await client().from(TABLE).select('data').eq('id', id).single()
  if (error) throw new Error(toMessage(error), { cause: error })
  await importData(db, (data as { data: unknown }).data)
  writeSignature(signatureOf(await exportData(db)))
  setState({ choice: undefined })
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await client().auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw new Error(toMessage(error), { cause: error })
}

export async function signOut(): Promise<void> {
  await client().auth.signOut({ scope: 'local' })
}

/** À lancer une fois au démarrage : suit la connexion et sauvegarde automatiquement. */
export function startCloud() {
  if (!supabase) return
  supabase.auth.onAuthStateChange((event, session) => {
    const email = session?.user.email
    const changed = email !== state.email
    if (event === 'SIGNED_OUT') writeSignature(null)
    setState({
      ready: true,
      email,
      ...(changed ? { lastSavedAt: undefined, error: undefined, choice: undefined } : {}),
    })
    if (!email || !changed) return
    // Supabase demande de ne pas l'appeler directement dans ce callback.
    setTimeout(() => {
      listCopies()
        .then(([last]) => last && setState({ lastSavedAt: Date.parse(last.created_at) }))
        .catch((e: unknown) => setState({ error: toMessage(e) }))
        .finally(() => autoSave())
    }, 0)
  })

  // Quand l'appli passe en arrière-plan, revient, ou retrouve le réseau.
  document.addEventListener('visibilitychange', () => autoSave())
  window.addEventListener('online', () => autoSave())

  // À la fin de chaque séance, sans attendre.
  let finished: number | undefined
  liveQuery(() => db.workouts.filter((w) => !!w.endedAt).count()).subscribe({
    next: (count) => {
      if (finished !== undefined && count > finished) void saveToCloud()
      finished = count
    },
    error: () => undefined,
  })
}
