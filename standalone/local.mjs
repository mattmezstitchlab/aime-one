// Browser-only adapter for the same REST handlers. Selected at bundle time; never used on the server.
// No request, remote identity, service credential, publication or simulated server encryption.
export default null
export function http(status, message) {
  throw Object.assign(new Error(message), { status })
}
export function fail(e, res) {
  return res.status(e.status || 500).json({ error: e.message || 'Échec du stockage local.' })
}
export function headers() {}
export function sameOrigin() {}
export function check(fn) {
  return fn()
}
export function validId(v) {
  if (!/^[0-9a-f-]{36}$/.test(v)) http(400, 'Identifiant invalide.')
  return v
}
export function space() {
  return { scope: 'autonome', session: null }
}
export const randomUUID = () => crypto.randomUUID()
const sorted = (v) =>
  Array.isArray(v)
    ? v.map(sorted)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, sorted(v[k])]),
        )
      : v
export const isDeepStrictEqual = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b))
export const seal = structuredCloneLocal,
  reveal = structuredCloneLocal,
  readPrivate = structuredCloneLocal
function structuredCloneLocal(value) {
  return structuredClone(value)
}
export const protectDraft = (row) => structuredClone(row.draft)
export const publicSpace = () => 'autonome'
export const indexPublication = () => {}
export function issueInvite() {
  http(503, 'Le partage distant est désactivé en mode autonome.')
}
export const redeemInvite = issueInvite
let cached
export async function catalogue() {
  if (!cached) {
    const r = await fetch('/runtime/catalogue.json')
    if (!r.ok) throw Error('Catalogue de démonstration manquant.')
    cached = await r.json()
  }
  return structuredClone(cached)
}
let db
function store() {
  return (db ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('aime-one.autonome.v1', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('espaces')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(Error('Autorisez le stockage local pour utiliser la démo autonome.'))
  }))
}
export async function openVault(_db, key, _scope, empty) {
  const conn = await store()
  const row = await new Promise((resolve, reject) => {
    const r = conn.transaction('espaces').objectStore('espaces').get(key)
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
  const version = row?.version || 0
  return {
    value: row?.data ?? empty,
    commit: (data) =>
      new Promise((resolve, reject) => {
        const tx = conn.transaction('espaces', 'readwrite'),
          records = tx.objectStore('espaces'),
          get = records.get(key)
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(Error('Le stockage a changé ou est saturé. Rechargez la démo.'))
        get.onsuccess = () => {
          if ((get.result?.version || 0) !== version) {
            tx.abort()
            return
          }
          records.put({ version: version + 1, data }, key)
        }
      }),
  }
}
