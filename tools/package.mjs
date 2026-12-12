import { build } from 'esbuild'
import { copyFileSync as copy, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
for (const name of ['type', 'runtime', 'kit']) mkdirSync('public/' + name, { recursive: true })
await import('./standalone.mjs')
const notices = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'leaflet',
  '@fontsource-variable/outfit',
  '@fontsource/ibm-plex-mono',
  'fflate',
  'tailwindcss',
]
  .map((name) => {
    const dir = `node_modules/${name}`
    const pkg = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'))
    return `${name} ${pkg.version} · ${pkg.license}\n\n${readFileSync(`${dir}/LICENSE`, 'utf8')}`
  })
  .join('\n\n')
const packages = JSON.parse(readFileSync('package-lock.json', 'utf8')).packages
const inventory = Object.entries(packages)
  .filter(([name]) => name)
  .map(([name, pkg]) =>
    [name.replace('node_modules/', ''), pkg.version, pkg.license || 'voir le paquet'].join(' · '),
  )
  .join('\n')
writeFileSync(
  'docs/DEPENDANCES.txt',
  notices +
    '\n\nInventaire du verrouillage npm, y compris les outils de développement (pas tous distribués dans le lecteur) :\n' +
    inventory,
)
copy(
  'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
  'public/type/outfit.woff2',
)
copy(
  'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  'public/type/plex.woff2',
)
for (const [pkg, name] of [
  ['leaflet', 'leaflet'],
  ['@fontsource-variable/outfit', 'outfit'],
  ['@fontsource/ibm-plex-mono', 'plex'],
]) {
  if (existsSync('node_modules/' + pkg + '/LICENSE'))
    copy('node_modules/' + pkg + '/LICENSE', 'public/type/' + name + '-LICENSE.txt')
}
await build({
  entryPoints: ['src/reader.tsx'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.png': 'dataurl', '.svg': 'dataurl' },
  charset: 'utf8',
  minify: true,
  legalComments: 'inline',
  footer: { js: '/*! AIME ONE · third-party notices\n' + notices.replaceAll('*/', '* /') + '\n*/' },
  outdir: 'public/runtime',
})
if (process.argv.includes('--kit')) {
  copy('docs/TESTS.md', 'public/kit/tests.txt')
  copy('docs/INTEGRATION.md', 'public/kit/integration.txt')
  copy('docs/UNIVERSES.md', 'public/kit/universes.txt')
  copy('docs/UNION.md', 'public/kit/union.txt')
  copy('docs/DEPENDANCES.txt', 'public/kit/licenses.txt')
  copy('docs/RECETTE.md', 'public/kit/recette.txt')
  copy('README.md', 'public/kit/release.txt')
  // Do not ship the source archive to the public Worker. The private workflow retains its artifact.
  writeFileSync('public/.assetsignore', '/kit/aime-studio.zip\n/kit/SHA256SUMS\n')
  await import('./source.mjs')
}
