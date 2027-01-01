import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { backupFileName, clearAllData, exportData, importData } from '../db/backup'
import { exercisesByZone } from '../data/program'
import { downloadJson } from '../lib/storage'
import { useTheme, type ThemePreference } from '../lib/theme'
import { Card, PrimaryButton, SecondaryButton } from '../components/ui'
import { applyUpdate, buildLabel, checkForUpdate, useUpdateAvailable } from '../lib/pwa'
import { CloudCard } from '../components/CloudCard'
import { MachineSettingsEditor } from '../components/MachineSettingsEditor'
import { startingWeight } from '../data/startingWeights'
import { Sheet } from '../components/Sheet'
import { ExerciseGuide } from '../components/workout/ExerciseGuide'
import { ExercisePhoto } from '../components/workout/ExercisePhoto'
import { playRestEnd, setSoundEnabled, useSoundEnabled } from '../lib/sound'
import { formatKg } from '../lib/workout'
import type { SessionId } from '../data/types'

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Auto' },
  { value: 'light', label: 'Clair ☀️' },
  { value: 'dark', label: 'Sombre 🌙' },
]

export function ReglagesPage() {
  const settings = useLiveQuery(() => db.machineSettings.toArray())
  const { preference, setPreference } = useTheme()
  const sound = useSoundEnabled()
  const [guideId, setGuideId] = useState<string>()
  const fileInput = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<string>()
  const [filter, setFilter] = useState<SessionId>()
  const [openId, setOpenId] = useState<string>()
  const [savedId, setSavedId] = useState<string>()
  const [confirmWipe, setConfirmWipe] = useState(false)
  const [updateStatus, setUpdateStatus] = useState<string>()
  const updateAvailable = useUpdateAvailable()

  const byId = new Map(settings?.map((s) => [s.exerciseId, s]))

  async function onExport() {
    downloadJson(await exportData(db), backupFileName())
    setStatus('Sauvegarde téléchargée 💾')
  }

  async function onImport(file: File) {
    try {
      await importData(db, JSON.parse(await file.text()))
      setStatus('Données restaurées ✨')
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Import impossible.')
    }
  }

  async function onWipe() {
    await clearAllData(db)
    setConfirmWipe(false)
    setStatus('Tout est effacé, tu repars de zéro ✨')
  }

  async function onCheckUpdate() {
    setUpdateStatus('Recherche d’une nouvelle version…')
    const found = await checkForUpdate()
    setUpdateStatus(found ? undefined : 'Tu as déjà la dernière version ✨')
  }

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      {updateAvailable && (
        <Card hero className="flex flex-col gap-2">
          <p className="text-sm font-black">Une nouvelle version de l’appli est prête ✨</p>
          <p className="text-xs">Tes séances et tes réglages sont conservés.</p>
          <PrimaryButton onClick={() => void applyUpdate()}>Mettre à jour maintenant</PrimaryButton>
        </Card>
      )}

      <header className="border-line border-b-4 pb-3">
        <h1 className="text-xl lg:text-3xl">Mes réglages 🎛️</h1>
        <p className="mt-1 text-xs">Siège, dossier, charge : tout est là pour chaque exo</p>
      </header>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8 min-[90rem]:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 lg:gap-6">
          <nav aria-label="Filtrer par séance" className="flex flex-wrap gap-2">
            {([undefined, 1, 2, 3, 4] as const).map((s) => {
              const active = filter === s
              return (
                <button
                  key={s ?? 'tous'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(s)}
                  className={`border-line rounded-full border-2 px-3 py-1 text-xs font-bold ${
                    active ? 'bg-primary text-on-accent font-black' : 'bg-surface'
                  }`}
                >
                  {s ? `S${s}` : 'Tous'}
                </button>
              )
            })}
          </nav>

          {exercisesByZone()
            .map((g) => ({
              ...g,
              exercises: g.exercises.filter((e) => !filter || e.sessions.includes(filter)),
            }))
            .filter((g) => g.exercises.length > 0)
            .map((group) => (
              <section
                key={group.zone}
                aria-labelledby={`zone-${group.zone}`}
                className="flex flex-col gap-2"
              >
                <h2 id={`zone-${group.zone}`} className="text-base">
                  {group.zone} {group.emoji}
                </h2>
                <ul className="flex flex-col gap-2 lg:gap-3 min-[90rem]:grid min-[90rem]:grid-flow-dense min-[90rem]:grid-cols-2">
                  {group.exercises.map((ex) => {
                    const s = byId.get(ex.id)
                    const open = openId === ex.id
                    return (
                      <li
                        key={ex.id}
                        className={`border-line bg-surface rounded-card border-2 text-xs ${open ? 'min-[90rem]:col-span-2' : ''}`}
                      >
                        <div className="flex items-start gap-3 px-3 pt-2.5">
                          <ExercisePhoto exerciseId={ex.id} name={ex.name} />
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => {
                              setOpenId(open ? undefined : ex.id)
                              setSavedId(undefined)
                            }}
                            className="flex min-w-0 flex-1 items-center justify-between gap-3 py-1 text-left"
                          >
                            <span>
                              <strong className="text-sm">{ex.name}</strong>
                              <br />
                              {s?.settings || 'Pas encore de réglage'} · S{ex.sessions.join(', S')}
                              {s?.availableWeights?.length
                                ? ` · ⚖️ ${s.availableWeights.length} poids`
                                : ''}
                              {s?.note ? (
                                <span className="block opacity-70">📝 {s.note}</span>
                              ) : null}
                              {savedId === ex.id && (
                                <span role="status" className="block font-black">
                                  Enregistré ✨
                                </span>
                              )}
                            </span>
                            <strong className="shrink-0 text-sm">
                              {ex.bodyweight ? (
                                'PDC'
                              ) : s?.currentWeightKg ? (
                                formatKg(s.currentWeightKg)
                              ) : startingWeight(ex.id) !== undefined ? (
                                <span className="font-normal opacity-70">
                                  ≈ {formatKg(startingWeight(ex.id)!)}
                                </span>
                              ) : (
                                '—'
                              )}{' '}
                              {open ? '✕' : '✏️'}
                            </strong>
                          </button>
                        </div>
                        <div className="flex gap-1.5 px-3 pt-2 pb-2.5">
                          <button
                            type="button"
                            onClick={() => setGuideId(ex.id)}
                            className="border-line/40 rounded-full border px-2.5 py-1 text-[0.6875rem] font-bold"
                          >
                            📍 Consignes
                          </button>
                        </div>
                        {guideId === ex.id && (
                          <Sheet title={ex.name} onClose={() => setGuideId(undefined)}>
                            <ExerciseGuide exercise={ex} showMuscles />
                          </Sheet>
                        )}
                        {open && (
                          <div className="border-line border-t-2 p-3">
                            <MachineSettingsEditor
                              exercise={ex}
                              setting={s}
                              onSaved={() => {
                                setOpenId(undefined)
                                setSavedId(ex.id)
                              }}
                            />
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
        </div>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-2 p-3!">
            <h2 className="text-sm">Apparence 🎨</h2>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Thème">
              {THEMES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={preference === t.value}
                  onClick={() => setPreference(t.value)}
                  className={`border-line rounded-button border-2 px-2 py-1.5 text-xs font-bold ${
                    preference === t.value ? 'bg-primary text-on-accent' : 'bg-surface'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Card>

          <Card className="flex items-center justify-between gap-3 p-3!">
            <div>
              <h2 className="text-sm">Son de fin de récup 🔔</h2>
              <p className="text-[0.6875rem]">Un petit carillon quand c’est reparti.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={sound}
              aria-label="Son de fin de récup"
              onClick={() => {
                setSoundEnabled(!sound)
                if (!sound) playRestEnd()
              }}
              className={`border-line rounded-button shrink-0 border-2 px-3 py-1.5 text-xs font-bold ${
                sound ? 'bg-primary text-on-accent' : 'bg-surface'
              }`}
            >
              {sound ? 'Activé' : 'Coupé'}
            </button>
          </Card>

          <CloudCard />

          <Card className="flex flex-col gap-2 p-3!">
            <h2 className="text-sm">Mes données 💾</h2>
            <p className="text-[0.6875rem]">
              Elles restent sur cet appareil : fais une sauvegarde de temps en temps.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <SecondaryButton className="py-1.5! text-xs!" onClick={onExport}>
                Exporter
              </SecondaryButton>
              <SecondaryButton
                className="py-1.5! text-xs!"
                onClick={() => fileInput.current?.click()}
              >
                Importer
              </SecondaryButton>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void onImport(file)
                e.target.value = ''
              }}
            />
            {confirmWipe ? (
              <div className="border-line rounded-button flex flex-col gap-2 border-2 p-2.5 text-xs">
                <p className="font-bold">
                  Effacer toutes tes séances, charges, réglages machines, mesures et cours Kore ?
                  Exporte d’abord si tu veux les garder.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <SecondaryButton
                    className="py-1.5! text-xs!"
                    onClick={() => setConfirmWipe(false)}
                  >
                    Annuler
                  </SecondaryButton>
                  <button
                    type="button"
                    onClick={() => void onWipe()}
                    className="border-line rounded-button border-2 bg-red-600 py-1.5 text-xs font-black text-white"
                  >
                    Oui, tout effacer
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setConfirmWipe(true)
                  setStatus(undefined)
                }}
                className="self-start text-xs font-bold underline underline-offset-2"
              >
                Tout effacer 🗑️
              </button>
            )}
            {status && (
              <p role="status" className="text-xs font-bold">
                {status}
              </p>
            )}
          </Card>

          <Card className="flex flex-col gap-2 p-3!">
            <h2 className="text-sm">Appli 📲</h2>
            <p className="text-[0.6875rem]">Version du {buildLabel()}</p>
            {updateAvailable ? (
              <PrimaryButton className="py-1.5! text-xs!" onClick={() => void applyUpdate()}>
                Mettre à jour maintenant ✨
              </PrimaryButton>
            ) : (
              <SecondaryButton className="py-1.5! text-xs!" onClick={() => void onCheckUpdate()}>
                Vérifier les mises à jour
              </SecondaryButton>
            )}
            {updateStatus && (
              <p role="status" className="text-xs font-bold">
                {updateStatus}
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
