import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

// The app skips data requests when configuration is absent, so the client only
// needs a syntactically valid placeholder to stay importable in every environment.
export const supabase = createClient(
  supabaseUrl || "https://unconfigured.supabase.co",
  supabaseKey || "unconfigured",
)
