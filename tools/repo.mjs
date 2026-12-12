// Create a local, owner-only Git tree from the exact deliverable. Never contact a remote.
import { unzipSync } from 'fflate'
import { mkdirSync, existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const cwd = resolve('release/aime-one')
if (existsSync(cwd)) throw Error('Le dépôt existe déjà. Déplacez-le pour ne pas perdre de modifications.')
const zip = readFileSync('dist/kit/aime-studio.zip')
if (!readFileSync('dist/kit/SHA256SUMS', 'utf8').startsWith(createHash('sha256').update(zip).digest('hex')))
  throw Error('Empreinte incorrecte.')
mkdirSync(cwd, { mode: 0o700, recursive: true })
chmodSync(cwd, 0o700)
for (const [name, data] of Object.entries(unzipSync(zip))) {
  const target = resolve(cwd, name)
  if (!target.startsWith(cwd + '/') || name.startsWith('.git/')) throw Error('Chemin interdit.')
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, data)
}
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })
git('init', '--initial-branch=main')
git('add', '--all')
git(
  '-c',
  'user.name=AIME ONE Release',
  '-c',
  'user.email=release@localhost.invalid',
  'commit',
  '-m',
  'AIME ONE — première livraison indépendante',
)
console.log(
  'Dépôt privé local : ' +
    join('release', 'aime-one') +
    ' · ' +
    git('rev-parse', '--short', 'HEAD').trim() +
    ' · aucun envoi distant.',
)
