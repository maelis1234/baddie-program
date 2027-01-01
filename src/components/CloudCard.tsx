import { useEffect, useState, type FormEvent } from 'react'
import {
  keepThisDevice,
  listCopies,
  restoreCopy,
  signIn,
  signOut,
  syncNow,
  useCloud,
  type CloudCopy,
  type DeviceChoice,
} from '../lib/cloud'
import { Sheet } from './Sheet'
import { Card, PrimaryButton, SecondaryButton } from './ui'

function formatDateTime(t: number | string): string {
  return new Date(t).toLocaleString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatCount(n: number): string {
  return n === 0 ? 'aucune séance' : `${n} séance${n > 1 ? 's' : ''}`
}

/** « iPhone · 2 séances », quand la copie le précise. */
function copyDetails(copy: CloudCopy): string {
  return [
    copy.device,
    typeof copy.workouts === 'number' && formatCount(copy.workouts),
    copy.safety && 'avant une restauration',
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Sur l'accueil : visible seulement quand il faut choisir entre deux versions. */
export function CloudChoiceBanner() {
  const { choice } = useCloud()
  if (!choice) return null
  return <CloudCard />
}

/** Synchronisation : connexion, synchro manuelle et restauration. */
export function CloudCard() {
  const cloud = useCloud()
  const [restoring, setRestoring] = useState(false)
  const [message, setMessage] = useState<string>()
  if (!cloud.available || !cloud.ready) return null

  return (
    <Card className="flex flex-col gap-2 p-3!">
      <h2 className="text-sm">Mes appareils ☁️</h2>
      {!cloud.email ? (
        <LoginForm />
      ) : cloud.choice ? (
        <ChooseData
          choice={cloud.choice}
          saving={cloud.syncing}
          error={cloud.error}
          onOther={() => setRestoring(true)}
          onDone={setMessage}
        />
      ) : (
        <>
          <p className="text-[0.6875rem]">
            Ton téléphone et ton ordinateur se mettent à jour tout seuls quand tu ouvres l’appli.
            Connectée avec {cloud.email}.
          </p>
          <p className="text-xs font-bold">
            {cloud.lastSyncAt
              ? `À jour : ${formatDateTime(cloud.lastSyncAt)} ✨`
              : 'Pas encore synchronisé'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <SecondaryButton
              className="py-1.5! text-xs!"
              disabled={cloud.syncing}
              onClick={() => {
                setMessage(undefined)
                void syncNow()
              }}
            >
              {cloud.syncing ? 'Un instant…' : 'Synchroniser'}
            </SecondaryButton>
            <SecondaryButton
              className="py-1.5! text-xs!"
              onClick={() => {
                setMessage(undefined)
                setRestoring(true)
              }}
            >
              Restaurer
            </SecondaryButton>
          </div>
          <p role="status" className="text-xs font-bold empty:hidden">
            {cloud.error ?? message}
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="self-start text-[0.6875rem] font-bold underline underline-offset-2"
          >
            Me déconnecter
          </button>
        </>
      )}
      {restoring && (
        <RestoreSheet
          onClose={() => setRestoring(false)}
          onDone={() => {
            setRestoring(false)
            setMessage('Données restaurées ✨')
          }}
        />
      )}
    </Card>
  )
}

const field =
  'border-line bg-surface rounded-button w-full border-2 px-3 py-2 text-base font-normal'

/** Données différentes entre l'appareil et le compte : on choisit avant tout envoi. */
function ChooseData({
  choice,
  saving,
  error,
  onOther,
  onDone,
}: {
  choice: DeviceChoice
  saving: boolean
  error?: string
  onOther: () => void
  onDone: (message: string) => void
}) {
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string>()
  const disabled = busy || saving
  const details = copyDetails(choice.copy)

  async function takeAccountData() {
    setBusy(true)
    setFailure(undefined)
    try {
      await restoreCopy(choice.copy.id)
      onDone('Données restaurées ✨')
    } catch (e) {
      setFailure(e instanceof Error ? e.message : 'Ça n’a pas marché.')
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-black">
        {choice.reason === 'conflict'
          ? 'Tes séances ne sont pas les mêmes ici et sur ton autre appareil. Lesquelles veux-tu garder ?'
          : 'Quelles séances veux-tu voir sur cet appareil ?'}
      </p>
      <PrimaryButton
        disabled={disabled}
        className="py-2! text-sm!"
        onClick={() => void takeAccountData()}
      >
        {choice.reason === 'conflict' ? 'Celles de l’autre appareil ☁️' : 'Celles de mon compte ☁️'}
        <span className="block text-[0.6875rem] font-bold">
          {details && `${details} · `}
          {formatDateTime(choice.copy.created_at)}
        </span>
      </PrimaryButton>
      <SecondaryButton disabled={disabled} onClick={() => void keepThisDevice()}>
        {choice.reason === 'conflict' ? 'Celles de cet appareil' : 'Celles déjà sur cet appareil'}
        <span className="block text-[0.6875rem]">{formatCount(choice.localWorkouts)}</span>
      </SecondaryButton>
      <p className="text-[0.6875rem]">
        {disabled
          ? 'Un instant…'
          : 'Rien n’est perdu : tu pourras changer d’avis avec « Restaurer ».'}
      </p>
      {(failure ?? error) && (
        <p role="alert" className="text-xs font-bold">
          {failure ?? error}
        </p>
      )}
      <div className="flex justify-between text-[0.6875rem] font-bold">
        <button type="button" onClick={onOther} className="underline underline-offset-2">
          Choisir une autre copie
        </button>
        <button
          type="button"
          onClick={() => void signOut()}
          className="underline underline-offset-2"
        >
          Me déconnecter
        </button>
      </div>
    </div>
  )
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-2">
      <p className="text-[0.6875rem]">
        Connecte-toi pour retrouver tes séances sur ton téléphone et ton ordinateur, et garder une
        copie en ligne.
      </p>
      <label className="flex flex-col gap-1 text-xs font-bold">
        E-mail
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-bold">
        Mot de passe
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="text-xs font-bold">
          {error}
        </p>
      )}
      <PrimaryButton type="submit" disabled={busy} className="py-1.5! text-sm!">
        {busy ? 'Connexion…' : 'Me connecter'}
      </PrimaryButton>
    </form>
  )
}

function RestoreSheet({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [copies, setCopies] = useState<CloudCopy[]>()
  const [chosen, setChosen] = useState<CloudCopy>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    listCopies()
      .then(setCopies)
      .catch((e: Error) => setError(e.message))
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(undefined)
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ça n’a pas marché.')
    }
    setBusy(false)
  }

  return (
    <Sheet title="☁️ Restaurer une copie" onClose={onClose}>
      <div className="flex flex-col gap-3 text-sm">
        {chosen ? (
          <>
            <p>
              Revenir à la copie du <strong>{formatDateTime(chosen.created_at)}</strong> ? Elle
              remplacera ce qu’il y a sur ton téléphone. L’état actuel est d’abord sauvegardé en
              ligne. Tes autres appareils suivront.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <SecondaryButton disabled={busy} onClick={() => setChosen(undefined)}>
                Annuler
              </SecondaryButton>
              <PrimaryButton
                disabled={busy}
                className="text-sm!"
                onClick={() =>
                  void run(async () => {
                    await restoreCopy(chosen.id)
                    onDone()
                  })
                }
              >
                {busy ? 'Un instant…' : 'Oui, restaurer'}
              </PrimaryButton>
            </div>
          </>
        ) : copies ? (
          copies.length === 0 ? (
            <p>Pas encore de copie en ligne.</p>
          ) : (
            <ul className="divide-line/20 flex flex-col divide-y">
              {copies.map((copy) => (
                <li key={copy.id}>
                  <button
                    type="button"
                    onClick={() => setChosen(copy)}
                    className="flex w-full justify-between py-2.5 text-left font-bold"
                  >
                    <span>
                      {formatDateTime(copy.created_at)}
                      <span className="block text-xs font-normal">{copyDetails(copy)}</span>
                    </span>
                    <span aria-hidden>›</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : (
          !error && <p>Chargement…</p>
        )}
        {error && (
          <p role="alert" className="text-xs font-bold">
            {error}
          </p>
        )}
      </div>
    </Sheet>
  )
}
