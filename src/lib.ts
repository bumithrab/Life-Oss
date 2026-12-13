import { createClient } from '@supabase/supabase-js'
// The anon key is safe in the browser because Row Level Security protects the data.
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export type Habit = { id: string; title: string; essential: boolean }
/** A date as YYYY-MM-DD in the user's own time zone. */
export const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA')
