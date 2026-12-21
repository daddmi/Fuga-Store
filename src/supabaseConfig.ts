export function getSupabaseConfigError(urlValue: string | undefined, keyValue: string | undefined) {
  const url = urlValue?.trim()
  const key = keyValue?.trim()

  if (!url && !key) return null
  if (!url || !key) {
    return 'Supabase configuration is incomplete. Set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  }

  try {
    const parsedUrl = new URL(url)
    if (['http:', 'https:'].includes(parsedUrl.protocol) && parsedUrl.hostname) return null
  } catch {
    return 'VITE_SUPABASE_URL is invalid. Set it to the Project URL shown in your Supabase project settings.'
  }

  return 'VITE_SUPABASE_URL is invalid. Set it to the Project URL shown in your Supabase project settings.'
}
