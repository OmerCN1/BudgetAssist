import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const configured = Boolean(supabaseUrl && supabaseKey)
const realClient = configured ? createClient(supabaseUrl, supabaseKey) : null

// Canlı bağlar: demo açılınca bütün servisler aynı import üzerinden demo istemcisini görür.
export let hasSupabaseConfig = configured
export let supabase = realClient

export function switchToDemoClient(client) {
  supabase = client
  hasSupabaseConfig = true
}

export function switchToRealClient() {
  supabase = realClient
  hasSupabaseConfig = configured
}
