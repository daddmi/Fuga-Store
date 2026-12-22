import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import config from '../vite.config.ts'
import { getSupabaseConfigError } from '../src/supabaseConfig.ts'
import { legacyRouteRedirects } from '../src/routeConfig.ts'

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

test('legacy dashboard URLs redirect to registered account routes', () => {
  assert.deepEqual(legacyRouteRedirects, [
    { path: '/dashboard', destination: '/account' },
    { path: '/vendor/dashboard', destination: '/vendor' },
    { path: '/agent/dashboard', destination: '/agent' },
    { path: '/property-agent', destination: '/agent' },
    { path: '/property-agent/dashboard', destination: '/agent' },
  ])
})

test('Vercel serves the SPA entry point for extensionless client routes', async () => {
  const vercelConfig = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  assert.ok(vercelConfig.rewrites.some((rewrite) =>
    rewrite.source === '/:path((?!.*\\.).*)' && rewrite.destination === '/index.html',
  ))
})
