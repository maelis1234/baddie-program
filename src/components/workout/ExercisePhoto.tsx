import { useEffect, useId, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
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
          <PhotoPanel exerciseId={exerciseId} own={own?.dataUrl} example={example} />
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
  own?: string
  example?: [string, string]
}) {
  const id = useId()
  const [frame, setFrame] = useState(0)
  const [error, setError] = useState<string>()
  const looping = !own && !!example
  useEffect(() => {
    if (!looping) return
    const t = setInterval(() => setFrame((f) => 1 - f), 1400)
    return () => clearInterval(t)
  }, [looping])

  return (
    <div className="flex flex-col gap-3">
      {own ? (
        <img src={own} alt="Ta photo de la machine" className="rounded-card w-full" />
      ) : example ? (
        <figure>
          <div className="relative">
            <img
              src={example[frame]}
              alt={frame === 0 ? 'Position de départ' : 'Position d’arrivée'}
              className="rounded-card aspect-[4/3] w-full object-cover"
            />
            <span className="bg-surface/90 absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[0.6875rem] font-bold">
              {frame === 0 ? 'Départ' : 'Arrivée'}
            </span>
          </div>
          <figcaption className="mt-1 text-[0.6875rem] opacity-70">
            {photoCredit(exerciseId)}. La machine de ta salle peut être un peu différente.
          </figcaption>
        </figure>
      ) : (
        <p className="text-sm">Pas encore de photo pour cet exercice.</p>
      )}

      <label
        htmlFor={id}
        className="border-line bg-surface rounded-button block cursor-pointer border-2 px-4 py-2 text-center text-sm font-bold"
      >
        {own ? '📷 Changer ma photo' : '📷 Prendre ma machine en photo'}
      </label>
      <input
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          try {
            setError(undefined)
            await saveMachinePhoto(exerciseId, await resizePhoto(file))
          } catch {
            setError('Cette photo n’a pas pu être lue. Réessaie avec une autre.')
          }
        }}
      />
      {error && (
        <p role="alert" className="text-xs font-bold">
          {error}
        </p>
      )}
      {own && example && (
        <button
          type="button"
          onClick={() => void deleteMachinePhoto(exerciseId)}
          className="self-center text-xs font-bold underline underline-offset-2"
        >
          Revenir à la photo d’exemple
        </button>
      )}
      {own && !example && (
        <button
          type="button"
          onClick={() => void deleteMachinePhoto(exerciseId)}
          className="self-center text-xs font-bold underline underline-offset-2"
        >
          Supprimer ma photo
        </button>
      )}
      <p className="text-center text-[0.6875rem] opacity-70">
        Ta photo est gardée avec tes données, visible par toi seule.
      </p>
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
