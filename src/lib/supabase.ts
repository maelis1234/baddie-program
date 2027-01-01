import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

function create(): SupabaseClient | undefined {
  if (!url || !key) return undefined
  try {
    return createClient(url.trim(), key.trim())
  } catch {
    // Adresse mal copiée : l'appli continue de marcher, sans sauvegarde en ligne.
    return undefined
  }
}

/** Absent si Supabase n'est pas configuré : l'appli marche alors uniquement en local. */
export const supabase = create()
