// Private Supabase Storage. Opaque per-workspace namespaces and immutable, create-only commits.
// A simultaneous writer cannot overwrite another revision. Never fall back to a public table.
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { seal, reveal } from './envelopes.js'
import { http, validId } from './gate.js'
export const bucket = 'aime-one-private'
export const digest = (v) => createHash('sha256').update(v).digest('hex')
const pathFor = (name, scope) =>
  name +
  '/' +
  createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY)
    .update(name + ':' + scope)
    .digest('hex')
const service = (db) => db.storage.from(bucket)
async function fetchData(db, path) {
  const { data, error } = await service(db).download(path)
  if (error) {
    if (['404', '400'].includes(String(error.status || error.statusCode))) http(404, 'Accès indisponible.')
    throw error
  }
  return JSON.parse(await data.text())
}
async function write(db, path, value) {
  const raw = Buffer.from(JSON.stringify(value))
  if (raw.length > 16000000)
    http(413, 'Espace de démonstration saturé. Conservez vos exports avant de libérer de la place.')
  const { error } = await service(db).upload(path, raw, {
    contentType: 'application/json',
    cacheControl: '0',
    upsert: false,
  })
  if (error) {
    if (/duplicate|exists|conflict/i.test(error.message) || Number(error.statusCode) === 409)
      http(409, 'Une autre modification est arrivée. Rechargez votre espace.')
    throw error
  }
}
export async function openVault(db, name, scope, empty) {
  const folder = pathFor(name, scope)
  const { data, error } = await service(db).list(folder, {
    limit: 4,
    sortBy: { column: 'name', order: 'desc' },
  })
  if (error) throw error
  const previous = data.filter((x) => /^\d{12}\.json$/.test(x.name))
  const rank = previous.length ? Number(previous[0].name.slice(0, 12)) : 0
  const key = rank ? folder + '/' + previous[0].name : ''
  const secret = 'aime-one:storage:v1'
  const value = rank ? reveal(await fetchData(db, key), 'vault', scope, key, secret) : empty
  async function commit(next) {
    const nextKey = folder + '/' + String(rank + 1).padStart(12, '0') + '.json'
    await write(db, nextKey, seal(next, 'vault', scope, nextKey, secret))
    // Keep the immediate predecessor to reject late writers and allow concurrent readers to finish.
    if (previous.length > 1) await service(db).remove(previous.slice(1).map((r) => folder + '/' + r.name))
  }
  return { value, commit, rank }
}
export async function indexPublication(db, id, scope) {
  const key = pathFor('locator', validId(id)) + '.json'
  await write(db, key, seal({ scope }, 'locator', id, key, 'aime-one:locator'))
}
export async function publicSpace(db, id) {
  const key = pathFor('locator', validId(id)) + '.json'
  try {
    return reveal(await fetchData(db, key), 'locator', id, key, 'aime-one:locator').scope
  } catch {
    http(404, 'Lien inconnu ou expiré.')
  }
}
export function issueInvite(row, site) {
  const token = row.id + '.' + randomBytes(32).toString('hex')
  const hash = digest(token)
  const expires = Date.now() + 24 * 60 * 60 * 1000
  return { token, invitation: { hash, expires, view: seal(site, 'invitation', row.id, hash, token) } }
}
export async function redeemInvite(db, token) {
  if (typeof token !== 'string' || !/^[-a-f\d]{36}\.[a-f\d]{64}$/.test(token)) http(400, 'Invitation invalide.')
  const id = token.split('.')[0],
    scope = await publicSpace(db, id)
  const v = await openVault(db, 'projects', scope, []),
    row = v.value.find((r) => r.id === id)
  const inv = row?.invitation
  if (!inv || row.archived || inv.expires < Date.now() || digest(token) !== inv.hash)
    http(410, 'Invitation expirée, révoquée ou déjà utilisée.')
  // An immutable claim also rejects delayed or concurrent redemption requests.
  await write(db, pathFor('redeemed', inv.hash) + '.json', { expires: inv.expires })
  const site = reveal(inv.view, 'invitation', id, inv.hash, token)
  delete row.invitation
  await v.commit(v.value)
  return site
}
