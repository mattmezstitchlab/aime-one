import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { createHash } from 'node:crypto'
const bytes = readFileSync('dist/kit/aime-studio.zip'),
  files = unzipSync(bytes)
assert(readFileSync('dist/kit/SHA256SUMS', 'utf8').startsWith(createHash('sha256').update(bytes).digest('hex')))
for (const id of [
  '.github/workflows/ci.yml',
  '.github/workflows/deploy.yml',
  'wrangler.jsonc',
  'docs/RECETTE.md',
  'package-lock.json',
  'api/projects.js',
  'cloudflare/worker.mjs',
  'tests/cloudflare.mjs',
  'standalone/browser.mjs',
])
  assert(files[id], id)
for (const name of Object.keys(files))
  assert(
    !/(?:\.env|\.dev\.vars|vercel\.json|\.git\/|\.vite-source-tags|node_modules|^dist\/)/i.test(name),
    name,
  )
const entry = readFileSync('dist/index.html', 'utf8')
assert(
  !/data-arena|__arena|data-element-picker|designarena\.ai|rrweb|source-loc/i.test(entry),
  'Instrument de prévisualisation présent',
)
for (const name of [
  'index.html',
  ...readdirSync('dist/assets').map((n) => 'assets/' + n),
  'runtime/demo.js',
  'runtime/catalogue.json',
  'runtime/reader.js',
]) {
  const body = readFileSync('dist/' + name, 'utf8')
  assert(
    !/data-arena|designarena\.ai|SUPABASE_SERVICE_ROLE_KEY|FULLSTACK_RESTORE_API_URL|sb_secret_|\.supabase\.co\b/i.test(
      body,
    ),
    'Source externe ou privée : ' + name,
  )
}
console.log('Source et dist : contrôles de périmètre et d’intégrité réussis.')
