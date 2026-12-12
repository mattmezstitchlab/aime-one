import { existsSync, readFileSync, readdirSync, lstatSync, writeFileSync } from 'node:fs'
import { zipSync } from 'fflate'
import { createHash } from 'node:crypto'
// Explicit allow list, independent of .git, Vercel, CI and the address of any backend.
const sources = {}
// Some hosts omit dotfiles during upload. Carry only these public build instructions, never environment files.
const metadata = [
  '.github/workflows/ci.yml',
  '.github/workflows/deploy.yml',
  '.gitignore',
  '.vercelignore',
  '.nvmrc',
]
const transport = 'tools/pack-meta.json'
if (metadata.every((name) => existsSync(name)))
  writeFileSync(
    transport,
    JSON.stringify(Object.fromEntries(metadata.map((name) => [name, readFileSync(name, 'utf8')]))),
  )
const preserved = existsSync(transport) ? JSON.parse(readFileSync(transport, 'utf8')) : {}
function add(path) {
  if (path === transport) return
  if (!existsSync(path) && metadata.includes(path) && typeof preserved[path] === 'string') {
    encode(path, Buffer.from(preserved[path]))
    return
  }
  const stat = lstatSync(path)
  if (stat.isSymbolicLink()) throw Error('Lien symbolique interdit : ' + path)
  if (stat.isDirectory()) {
    for (const name of readdirSync(path).sort())
      if (name !== '__pycache__' && !name.endsWith('.pyc')) add(path + '/' + name)
    return
  }
  if (
    /(?:^|\/)(?:\.env.*|\.dev\.vars.*|\.git|vercel\.json|node_modules|.*\.(?:pem|key|p12|sqlite|log))$/.test(
      path,
    )
  )
    throw Error('Chemin non livrable : ' + path)
  if (path === 'src/App.css' || path.startsWith('src/assets/')) return
  encode(path, readFileSync(path))
}
function encode(path, data) {
  if (!/\.(?:webp|mp4|woff2)$/.test(path)) {
    const s = data.toString('utf8')
    if (
      /(?:sb_secret_[\w-]{16,}|eyJ[\w-]{15,}\.eyJ[\w-]{12,}\.|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{30,})/.test(
        s,
      )
    )
      throw Error('Signature confidentielle : ' + path)
    for (const k of [
      'SUPABASE_SERVICE_ROLE_KEY',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'CLOUDFLARE_API_TOKEN',
      'GITHUB_TOKEN',
    ])
      if (process.env[k]?.length > 16 && s.includes(process.env[k])) throw Error('Valeur sensible : ' + path)
  }
  sources[path] = [
    new Uint8Array(data),
    { mtime: new Date(2026, 11, 12, 0, 0, 0), level: /\.(?:webp|mp4|woff2)$/.test(path) ? 0 : 7 },
  ]
}
for (const path of [
  ...metadata,
  'README.md',
  'src',
  'api',
  'lib',
  'docs',
  'tools',
  'tests',
  'standalone',
  'cloudflare',
  'public/photos',
  'public/favicon.svg',
  'public/sonde.html',
  'package.json',
  'package-lock.json',
  'eslint.config.js',
  'tsconfig.app.json',
  'tsconfig.node.json',
  'tsconfig.json',
  'vite.config.ts',
  'wrangler.jsonc',
  'index.html',
])
  add(path)
const html =
  readFileSync('index.html', 'utf8').split('</title>')[0] +
  '</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n'
sources['index.html'][0] = new TextEncoder().encode(html)
const data = zipSync(sources)
const sum = createHash('sha256').update(data).digest('hex')
writeFileSync('public/kit/aime-studio.zip', data)
writeFileSync('public/kit/SHA256SUMS', `${sum}  aime-studio.zip\n`)
console.log('aime-one : ' + Object.keys(sources).length + ' fichiers sources · SHA-256 ' + sum)
