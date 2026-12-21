import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { backupFileName, exportData, importData } from '../db/backup'
import { exercisesByZone } from '../data/program'
import { downloadJson } from '../lib/storage'
import { useTheme, type ThemePreference } from '../lib/theme'
import { Card, SecondaryButton } from '../components/ui'

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Auto' },
  { value: 'light', label: 'Clair ☀️' },
  { value: 'dark', label: 'Sombre 🌙' },
]

export function ReglagesPage() {
  const settings = useLiveQuery(() => db.machineSettings.toArray())
  const { preference, setPreference } = useTheme()
  const fileInput = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<string>()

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

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <header className="border-line border-b-4 pb-3">
        <h1 className="text-xl">Mes réglages 🎛️</h1>
        <p className="mt-1 text-xs">Siège, dossier, charge : tout est là pour chaque exo</p>
      </header>

      {exercisesByZone().map((group) => (
        <section
          key={group.zone}
          aria-labelledby={`zone-${group.zone}`}
          className="flex flex-col gap-2"
        >
          <h2 id={`zone-${group.zone}`} className="text-base">
            {group.zone} {group.emoji}
          </h2>
          <ul className="flex flex-col gap-2">
            {group.exercises.map((ex) => {
              const s = byId.get(ex.id)
              return (
                <li
                  key={ex.id}
                  className="border-line bg-surface rounded-card flex items-center justify-between gap-3 border-2 px-3 py-2.5 text-xs"
                >
                  <div>
                    <strong className="text-sm">{ex.name}</strong>
                    <br />
                    {s?.settings || 'Pas encore de réglage'} · S{ex.sessions.join(', S')}
                  </div>
                  <strong className="shrink-0 text-base">
                    {s?.currentWeightKg !== undefined ? `${s.currentWeightKg} kg` : '—'}
                  </strong>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <Card className="flex flex-col gap-3">
        <h2 className="text-lg">Apparence</h2>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Thème">
          {THEMES.map((t) => (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={preference === t.value}
              onClick={() => setPreference(t.value)}
              className={`border-line rounded-button border-2 px-2 py-2 text-xs font-bold ${
                preference === t.value ? 'bg-primary text-on-accent' : 'bg-surface'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-lg">Mes données 💾</h2>
        <p className="text-xs leading-relaxed">
          Tes données restent sur ton téléphone. Exporte une sauvegarde de temps en temps pour ne
          rien perdre.
        </p>
        <SecondaryButton onClick={onExport}>Exporter mes données</SecondaryButton>
        <SecondaryButton onClick={() => fileInput.current?.click()}>
          Importer une sauvegarde
        </SecondaryButton>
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
        {status && (
          <p role="status" className="text-xs font-bold">
            {status}
          </p>
        )}
      </Card>
    </div>
  )
}
