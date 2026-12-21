import assert from 'node:assert/strict'
import { test } from 'node:test'
import config from '../vite.config.ts'

test('Vite configuration loads the PWA plugin', () => {
  const plugins = (config.plugins ?? []).flat(Infinity)
  assert.ok(plugins.some((plugin) => plugin?.name === 'vite-plugin-pwa'))
})
