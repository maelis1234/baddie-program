import { useEffect, useId, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type MachinePhoto } from '../../db/db'
import { deleteMachinePhoto, saveMachinePhoto } from '../../db/workouts'
import { examplePhotos, photoCredit } from '../../data/photos'
import { resizePhoto } from '../../lib/photo'
import { Sheet } from '../Sheet'

/** Vignette de la machine à côté du nom de l'exercice ; agrandie au toucher. */
export function ExercisePhoto({ exerciseId, name }: { exerciseId: string; name: string }) {
  const [open, setOpen] = useState(false)
  const own = useLiveQuery(() => db.photos.get(exerciseId), [exerciseId])
  const example = examplePhotos(exerciseId)
  const thumb = own?.dataUrl ?? example?.[0]
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Voir la photo : ${name}`}
        className="border-line/20 bg-bg rounded-button flex size-16 shrink-0 items-center justify-center overflow-hidden border"
      >
        {thumb ? (
          <img src={thumb} alt="" className="size-full object-cover" />
        ) : (
          <span aria-hidden className="text-xl">
            📷
          </span>
        )}
      </button>
      {open && (
        <Sheet title="📷 La machine" onClose={() => setOpen(false)}>
          <PhotoPanel exerciseId={exerciseId} own={own} example={example} />
        </Sheet>
      )}
    </>
  )
}

function PhotoPanel({
  exerciseId,
  own,
  example,
}: {
  exerciseId: string
  own?: MachinePhoto
  example?: [string, string]
}) {
  const [frame, setFrame] = useState(0)
  const [error, setError] = useState<string>()
  const images = own ? [own.dataUrl, own.endDataUrl].filter((u) => u !== undefined) : example
  const looping = images?.length === 2
  useEffect(() => {
    if (!looping) return
    const t = setInterval(() => setFrame((f) => 1 - f), 1400)
    return () => clearInterval(t)
  }, [looping])
  const shown = looping ? frame : 0

  async function onPick(file: File, position: 'start' | 'end') {
    try {
      setError(undefined)
      await saveMachinePhoto(exerciseId, await resizePhoto(file), position)
    } catch {
      setError('Cette photo n’a pas pu être lue. Réessaie avec une autre.')
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {images ? (
        <figure>
          <div className="relative">
            <img
              src={images[shown]}
              alt={
                !looping
                  ? 'Ta photo de la machine'
                  : shown === 0
                    ? 'Position de départ'
                    : 'Position d’arrivée'
              }
              className={`rounded-card w-full ${looping ? 'aspect-[4/3] object-cover' : ''}`}
            />
            {looping && (
              <span className="bg-surface/90 absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[0.6875rem] font-bold">
                {shown === 0 ? 'Départ' : 'Arrivée'}
              </span>
            )}
          </div>
          {!own && (
            <figcaption className="mt-1 text-[0.6875rem] opacity-70">
              {photoCredit(exerciseId)}. La machine de ta salle peut être un peu différente.
            </figcaption>
          )}
        </figure>
      ) : (
        <p className="text-sm">Pas encore de photo pour cet exercice.</p>
      )}

      {own ? (
        <div className="grid grid-cols-2 gap-2">
          <PhotoInput label="📷 Départ" onPick={(f) => void onPick(f, 'start')} />
          <PhotoInput
            label={own.endDataUrl ? '📷 Arrivée' : '➕ Arrivée'}
            onPick={(f) => void onPick(f, 'end')}
          />
        </div>
      ) : (
        <PhotoInput
          label="📷 Mettre mes photos de la machine"
          onPick={(f) => void onPick(f, 'start')}
        />
      )}
      {error && (
        <p role="alert" className="text-xs font-bold">
          {error}
        </p>
      )}
      {own && (
        <button
          type="button"
          onClick={() => void deleteMachinePhoto(exerciseId)}
          className="self-center text-xs font-bold underline underline-offset-2"
        >
          {example ? 'Revenir à l’image d’exemple' : 'Supprimer mes photos'}
        </button>
      )}
      <p className="text-center text-[0.6875rem] opacity-70">
        {own && !own.endDataUrl
          ? 'Ajoute la position d’arrivée pour voir le mouvement.'
          : 'Tes photos sont gardées avec tes données, visibles par toi seule.'}
      </p>
    </div>
  )
}

/** Appareil photo ou galerie, au choix du téléphone. */
function PhotoInput({ label, onPick }: { label: string; onPick: (file: File) => void }) {
  const id = useId()
  return (
    <div>
      <label
        htmlFor={id}
        className="border-line bg-surface rounded-button block cursor-pointer border-2 px-4 py-2 text-center text-sm font-bold"
      >
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onPick(file)
        }}
      />
    </div>
  )
}

/** Petite vignette seule, sans toucher (dans une liste déjà cliquable). */
export function ExerciseThumb({ exerciseId }: { exerciseId: string }) {
  const own = useLiveQuery(() => db.photos.get(exerciseId), [exerciseId])
  const src = own?.dataUrl ?? examplePhotos(exerciseId)?.[0]
  return (
    <span className="border-line/20 bg-bg rounded-button flex size-11 shrink-0 items-center justify-center overflow-hidden border">
      {src ? (
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <span aria-hidden>📷</span>
      )}
    </span>
  )
}
