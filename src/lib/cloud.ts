import { useSyncExternalStore } from 'react'
import Dexie from 'dexie'
import { db, TABLE_NAMES, type SetLog, type Workout } from '../db/db'
import { exportData, importData, isBackup, type Backup } from '../db/backup'
import { supabase } from './supabase'

/**
 * Synchronisation entre appareils. Chaque appareil garde ses données en local et retient la
 * dernière copie en ligne avec laquelle il était d'accord :
 * - rien n'a changé ici et il y a plus récent en ligne : on récupère ;
 * - des changements ici et rien de nouveau en ligne : on envoie ;
 * - des changements des deux côtés : on demande lequel garder.
 */
const TABLE = 'sauvegardes'
/** Empreinte des données à la dernière synchro. */
const SIGNATURE_KEY = 'baddie-cloud-signature'
/** Copie en ligne correspondant à la dernière synchro. */
const COPY_KEY = 'baddie-cloud-copy'
/** Attente après une modification, pour regrouper les changements rapprochés. */
const CHANGE_DELAY_MS = 4000
/** Délai minimum entre deux vérifications au retour sur l'appli. */
const MIN_DELAY_MS = 5000
const KEEP_RECENT = 20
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

/** Les données de l'appareil et celles du compte sont différentes : à elle de choisir. */
export interface DeviceChoice {
  /** « first » : appareil jamais relié. « conflict » : modifié des deux côtés. */
  reason: 'first' | 'conflict'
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
  /** Dernière fois où l'appareil et le compte étaient d'accord. */
  lastSyncAt?: number
  syncing: boolean
  error?: string
  /** Tant qu'elle n'a pas choisi, rien n'est envoyé depuis cet appareil. */
  choice?: DeviceChoice
}

let state: CloudState = { available: !!supabase, ready: !supabase, syncing: false }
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
  return text || 'La synchronisation n’a pas marché.'
}

/** JSON aux clés triées : Supabase ne garde pas l'ordre des champs. */
function stableJson(value: unknown): string {
  return JSON.stringify(value, (_, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v,
  )
}

/** Empreinte courte des données : identique sur deux appareils qui ont les mêmes données. */
export function signatureOf(backup: Backup): string {
  const text = stableJson(TABLE_NAMES.map((name) => backup.tables[name] ?? []))
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return `${text.length}-${(h >>> 0).toString(36)}`
}

/** Dernière synchro de cet appareil, ou undefined s'il n'a jamais été relié au compte. */
function readSynced(): { signature: string; copyId: number } | undefined {
  try {
    const signature = localStorage.getItem(SIGNATURE_KEY)
    const copyId = Number(localStorage.getItem(COPY_KEY))
    return signature && copyId ? { signature, copyId } : undefined
  } catch {
    return undefined
  }
}

function forgetSynced() {
  try {
    localStorage.removeItem(SIGNATURE_KEY)
    localStorage.removeItem(COPY_KEY)
  } catch {
    // stockage indisponible : rien à oublier
  }
}

/** L'appareil et le compte sont d'accord sur cette copie. */
function markSynced(backup: Backup, copyId: number) {
  try {
    localStorage.setItem(SIGNATURE_KEY, signatureOf(backup))
    localStorage.setItem(COPY_KEY, String(copyId))
  } catch {
    // stockage indisponible : l'appli redemandera quoi garder
  }
  setState({ lastSyncAt: Date.now(), error: undefined, choice: undefined })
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

/** Copies à supprimer : on garde les 20 dernières, puis la dernière de chaque jour pendant 60 jours. */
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

/** La copie qui fait foi : la plus récente, sans compter les copies de sécurité. */
function latestOf(copies: CloudCopy[]): CloudCopy | undefined {
  return copies.find((c) => !c.safety)
}

async function download(id: number): Promise<Backup> {
  const { data, error } = await client().from(TABLE).select('data').eq('id', id).single()
  if (error) throw new Error(toMessage(error), { cause: error })
  const backup = (data as { data: unknown }).data
  if (!isBackup(backup)) throw new Error('Cette copie en ligne est illisible.')
  return backup
}

/** Envoie une copie et renvoie son numéro. */
async function upload(backup: Backup, safety = false): Promise<number> {
  const meta = {
    device: deviceName(navigator.userAgent, navigator.maxTouchPoints),
    workouts: countFinished(backup),
    safety,
  }
  const { data, error } = await client()
    .from(TABLE)
    .insert({ data: { ...backup, meta } })
    .select('id')
    .single()
  if (error) throw new Error(toMessage(error), { cause: error })
  // Le ménage est secondaire : s'il échoue, la copie est quand même enregistrée.
  try {
    const old = copiesToDelete(await listCopies())
    if (old.length) await client().from(TABLE).delete().in('id', old)
  } catch {
    // on réessaiera à la prochaine copie
  }
  return (data as { id: number }).id
}

function isEmpty(backup: Backup): boolean {
  return TABLE_NAMES.every((name) => (backup.tables[name] ?? []).length === 0)
}

/** La séance en cours ici (et toutes ses séries) existe-t-elle aussi dans l'autre version ? */
function keepsActiveWorkout(local: Backup, remote: Backup): boolean {
  const active = (local.tables.workouts as Workout[]).filter((w) => !w.endedAt).map((w) => w.id)
  const remoteWorkouts = new Set((remote.tables.workouts as Workout[]).map((w) => w.id))
  const remoteSets = new Set((remote.tables.sets as SetLog[]).map((x) => x.id))
  return (
    active.every((id) => remoteWorkouts.has(id)) &&
    (local.tables.sets as SetLog[])
      .filter((x) => active.includes(x.workoutId))
      .every((x) => remoteSets.has(x.id))
  )
}

function ask(reason: DeviceChoice['reason'], copy: CloudCopy, local: Backup, remote: Backup) {
  setState({
    error: undefined,
    choice: {
      reason,
      copy: { ...copy, workouts: countFinished(remote) },
      localWorkouts: countFinished(local),
    },
  })
}

/** Remplace les données locales, sauf si elles ont bougé pendant le téléchargement. */
async function pull(remote: Backup, copyId: number, expected: string) {
  if (signatureOf(await exportData(db)) !== expected) {
    again = true
    return
  }
  await importData(db, remote)
  markSynced(await exportData(db), copyId)
}

async function syncOnce() {
  const synced = readSynced()
  const local = await exportData(db)
  const signature = signatureOf(local)
  const latest = latestOf(await listCopies())
  const changedHere = signature !== synced?.signature

  if (!latest || latest.id === synced?.copyId) {
    // Rien de nouveau en ligne. On n'envoie jamais tout seul une appli vide.
    if (!changedHere) setState({ lastSyncAt: Date.now(), error: undefined, choice: undefined })
    else if (local.tables.workouts.length > 0) markSynced(local, await upload(local))
    return
  }

  const remote = await download(latest.id)
  if (signatureOf(remote) === signature) return markSynced(local, latest.id)
  if (!synced) {
    if (isEmpty(local)) return pull(remote, latest.id, signature)
    return ask('first', latest, local, remote)
  }
  if (changedHere || !keepsActiveWorkout(local, remote))
    return ask('conflict', latest, local, remote)
  return pull(remote, latest.id, signature)
}

/** Une seule opération à la fois : les autres attendent leur tour. */
let queue: Promise<unknown> = Promise.resolve()
function inTurn<T>(action: () => Promise<T>): Promise<T> {
  const result = queue.then(async () => {
    setState({ syncing: true })
    try {
      return await action()
    } finally {
      setState({ syncing: false })
    }
  })
  queue = result.catch(() => undefined)
  return result
}

let waiting: Promise<void> | undefined
let again = false

/** Met d'accord cet appareil et le compte. */
export function syncNow(): Promise<void> {
  if (!supabase || !state.email) return Promise.resolve()
  waiting ??= inTurn(async () => {
    waiting = undefined
    try {
      again = false
      await syncOnce()
      if (again) changed()
    } catch (e) {
      setState({ error: toMessage(e) })
    }
  })
  return waiting
}

/** Garde les données de cet appareil : elles deviennent la dernière copie du compte. */
export function keepThisDevice(): Promise<void> {
  return inTurn(async () => {
    try {
      const local = await exportData(db)
      markSynced(local, await upload(local))
    } catch (e) {
      setState({ error: toMessage(e) })
    }
  })
}

/** Revient à une copie, après avoir mis l'état actuel à l'abri. Les autres appareils suivront. */
export function restoreCopy(id: number): Promise<void> {
  return inTurn(async () => {
    const current = await exportData(db)
    const copy = await download(id)
    if (!isEmpty(current) && signatureOf(current) !== readSynced()?.signature) {
      await upload(current, true)
    }
    await importData(db, copy)
    const restored = await exportData(db)
    // Une ancienne copie redevient la plus récente, sinon la synchro annulerait la restauration.
    const isLatest = latestOf(await listCopies())?.id === id
    markSynced(restored, isLatest ? id : await upload(restored))
  })
}

let changeTimer: ReturnType<typeof setTimeout> | undefined

/** Une donnée vient de changer ici : on envoie dès que ça se calme. */
function changed() {
  clearTimeout(changeTimer)
  changeTimer = setTimeout(() => void syncIfChanged(), CHANGE_DELAY_MS)
}

async function syncIfChanged() {
  clearTimeout(changeTimer)
  changeTimer = undefined
  if (!state.email || state.choice) return
  // Rien de différent (par exemple juste après une récupération) : pas la peine d'appeler Supabase.
  if (signatureOf(await exportData(db)) === readSynced()?.signature) return
  await syncNow()
}

let lastCheck = 0
function check() {
  const now = Date.now()
  if (now - lastCheck < MIN_DELAY_MS) return
  lastCheck = now
  void syncNow()
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await client().auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw new Error(toMessage(error), { cause: error })
}

export async function signOut(): Promise<void> {
  await client().auth.signOut({ scope: 'local' })
}

/** À lancer une fois au démarrage : suit la connexion et synchronise automatiquement. */
export function startCloud() {
  if (!supabase) return
  supabase.auth.onAuthStateChange((event, session) => {
    const email = session?.user.email
    const isNew = email !== state.email
    if (event === 'SIGNED_OUT') forgetSynced()
    setState({
      ready: true,
      email,
      ...(isNew ? { lastSyncAt: undefined, error: undefined, choice: undefined } : {}),
    })
    // Supabase demande de ne pas l'appeler directement dans ce callback.
    if (email && isNew) setTimeout(() => void syncNow(), 0)
  })

  // Retour sur l'appli : on regarde s'il y a plus récent. Départ : on envoie sans attendre.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check()
    else void syncIfChanged()
  })
  window.addEventListener('focus', check)
  window.addEventListener('online', check)

  Dexie.on('storagemutated', changed)
}
