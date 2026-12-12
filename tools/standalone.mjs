import { build } from 'esbuild'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { assemble, fingerprint, approvedDigest } from '../lib/one-catalog.js'
const rows = JSON.parse(readFileSync('docs/catalogue-one.json', 'utf8'))
if (fingerprint(rows) !== approvedDigest) throw Error('L’instantané doit correspondre au catalogue approuvé.')
const cat = assemble(rows)
writeFileSync('public/runtime/catalogue.json', JSON.stringify(cat))
// Reuse the API business rules exactly; swap only the storage and Node-specific primitives.
const result = await build({
  entryPoints: ['standalone/browser.mjs'],
  platform: 'browser',
  format: 'esm',
  charset: 'utf8',
  minify: true,
  bundle: true,
  metafile: true,
  outfile: 'public/runtime/demo.js',
  plugins: [
    {
      name: 'browser-only',
      setup(b) {
        b.onResolve(
          { filter: /(?:db-client|envelopes|gate|vault|one-catalog)\.js$|^node:(util|crypto)$/ },
          () => ({ path: resolve('standalone/local.mjs') }),
        )
      },
    },
  ],
})
if (
  Object.keys(result.metafile.inputs).some((x) =>
    /db-client|db-wake|envelopes|vault|supabase|one-catalog/.test(x),
  )
)
  throw Error('Un module privé est entré dans la démo.')
