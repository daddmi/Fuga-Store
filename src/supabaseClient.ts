import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfigError } from './supabaseConfig'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigError = getSupabaseConfigError(supabaseUrl, supabaseAnonKey)

export const supabase =
  supabaseUrl && supabaseAnonKey && !supabaseConfigError
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null
