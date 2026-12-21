import assert from 'node:assert/strict'
import { test } from 'node:test'
import config from '../vite.config.ts'
import { getSupabaseConfigError } from '../src/supabaseConfig.ts'

test('Vite configuration loads the PWA plugin', () => {
  const plugins = (config.plugins ?? []).flat(Infinity)
  assert.ok(plugins.some((plugin) => plugin?.name === 'vite-plugin-pwa'))
})

test('invalid Supabase URLs are reported without creating a client', () => {
  assert.match(
    getSupabaseConfigError('not-a-url', 'anon-key'),
    /VITE_SUPABASE_URL is invalid/,
  )
})

test('incomplete Supabase configuration is reported', () => {
  assert.match(
    getSupabaseConfigError('https://project.supabase.co', undefined),
    /configuration is incomplete/,
  )
})

test('valid Supabase URLs and missing optional demo configuration are accepted', () => {
  assert.equal(getSupabaseConfigError('https://project.supabase.co', 'anon-key'), null)
  assert.equal(getSupabaseConfigError(undefined, undefined), null)
})
