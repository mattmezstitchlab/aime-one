// Direct, anonymous checks on the AIME ONE demo resources only. No service key or private project ID.
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'
import { bucket } from '../lib/vault.js'
import { fingerprint } from '../lib/one-catalog.js'
const publicClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
)
const storage = publicClient.storage.from(bucket)
const digest = fingerprint(JSON.parse(readFileSync('docs/catalogue-one.json', 'utf8')))
const path = `official/${digest}.json`
const files = await storage.list('official')
assert(!files.data?.length)
const direct = await storage.download(path)
assert(!direct.data && direct.error)
const probe = 'verification/' + crypto.randomUUID() + '.json'
const r = await storage.upload(probe, Buffer.from('{}'), { upsert: false, contentType: 'application/json' })
if (r.data) await storage.remove([probe])
assert(
  !r.data && r.error && String(r.error.statusCode) === '403',
  'Le stockage ne doit accepter aucune création anonyme.',
)
console.log('Coffre : aucune entrée listée, lecture directe indisponible, création anonyme refusée par RLS.')
