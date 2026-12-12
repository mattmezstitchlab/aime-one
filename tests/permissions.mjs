// Concerne exclusivement le serveur de recette. Chaque appel utilise nos propres objets-éprouvettes.
import assert from 'node:assert/strict'
const base = process.argv[2]
if (!base?.startsWith('https://') || base.includes('grok.me')) throw Error('Cibler la recette uniquement')
const jar = {}
async function call(as, path, method = 'GET', body, expected = 200) {
  const r = await fetch(base + '/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: jar[as] || '', Origin: base },
    body: body ? JSON.stringify(body) : undefined,
  })
  const set = r.headers.get('set-cookie')
  if (set && as !== 'anon') {
    assert.match(set, /HttpOnly/)
    jar[as] = set.split(';')[0]
  }
  const value = await r.json()
  assert.equal(
    r.status,
    expected,
    method + ' ' + path.split('?')[0] + ': ' + (value.error || 'statut inattendu'),
  )
  return value
}
const [cat] = await Promise.all([call('a', 'catalogue'), call('a', 'projects'), call('b', 'projects')])
const site = cat.models[0].site
const secret = crypto.randomUUID()
const before = site.content.name
site.privateNotes = secret
site.content.events[0]._private = true
site.content.events[0].title = secret
site.content.people[0].contact = secret
site.content.places[0].archived = true
site.content.places[0].name = secret
await call('anon', 'projects', 'POST', { action: 'fork', origin: 'montnoir', site }, 401)
const created = await call('a', 'projects', 'POST', { action: 'fork', origin: 'montnoir', site }, 201)
const { id, revision } = created
const path = 'projects?id=' + id
const link = 'projects?publication=' + id
assert.equal((await call('a', path)).draft.privateNotes, secret)
assert.equal((await call('b', 'projects')).length, 0)
await call('b', path, 'GET', undefined, 404)
await call('b', 'projects', 'PUT', { id, revision, action: 'publish' }, 404)
const tool = cat.instruments.find((t) => t.id === 'calendar')
const upgrade = {
  id,
  revision,
  action: 'instrument',
  kind: 'instrument',
  resource: tool.id,
  operation: 'update',
  expectedPin: '1.0.0',
  targetVersion: tool.version,
  settings: { weekStart: 'sunday' },
  approved: true,
}
await call('b', 'projects', 'PUT', upgrade, 404)
await call('a', 'projects', 'PUT', { ...upgrade, role: 'owner' }, 403)
await call('a', 'projects', 'PUT', { ...upgrade, approved: false }, 400)
await call('a', 'projects', 'PUT', { ...upgrade, settings: { weekStart: 'invalid' } }, 400)
await call(
  'a',
  'projects',
  'PUT',
  { action: 'save', id, revision, site: { ...site, library: { ...site.library, instruments: [] } } },
  403,
)
assert.equal((await call('a', path)).revision, revision)
console.log(
  'Installation inter-espace, rôle auto-déclaré, défaut de consentement, paramètre invalide et modification directe des références refusés.',
)
await call('b', 'projects', 'DELETE', { id, revision }, 404)
await call('b', 'projects', 'POST', { id, action: 'clone', structure: true, name: 'Éprouvette' }, 404)
await call('anon', link, 'GET', undefined, 404)
console.log(
  'Lecture propriétaire OK · écriture sans session 401 · lecture, publication, clonage et suppression inter-espaces refusés · publication absente 404',
)
const pub = await call('a', 'projects', 'PUT', { id, action: 'publish', revision })
const actual = await call('anon', link)
assert(!JSON.stringify(actual).includes(secret))
assert.equal(actual.site.content.events.length, site.content.events.length - 1)
assert.equal(actual.site.content.places.length, site.content.places.length - 1)
assert.equal(actual.site.content.name, before)
site.content.name = 'Nom modifié'
const upd = await call('a', 'projects', 'PUT', { action: 'save', site, id, revision: pub.revision })
assert.equal((await call('anon', link)).site.content.name, before)
assert.equal((await call('a', path)).draft.content.name, 'Nom modifié')
await call('a', 'projects', 'PUT', { action: 'withdraw', id, revision: pub.revision }, 409)
console.log('Instantané séparé · contacts, notes, privé et archives absents · révision périmée 409')
const copy = await call(
  'a',
  'projects',
  'POST',
  { action: 'clone', id, structure: false, name: 'Copie de recette' },
  201,
)
const cr = await call('a', 'projects?id=' + copy.id)
assert(!JSON.stringify(cr).includes(secret))
assert.equal(cr.published, null)
assert.equal(cr.draft.content.name, 'Copie de recette')
assert.equal((await call('a', path)).draft.content.name, 'Nom modifié')
const count = (await call('a', 'projects')).length
await call('a', 'projects', 'POST', { action: 'import', bundle: { format: 'refusé' } }, 400)
assert.equal((await call('a', 'projects')).length, count)
console.log('Clonage indépendant et import invalide sans mutation OK')
const issue = await call('a', 'projects', 'PUT', { action: 'issue', id, revision: upd.revision })
assert(!JSON.stringify(await call('a', path)).includes(issue.token))
const first = await call('anon', 'projects', 'POST', { action: 'redeem', token: issue.token })
assert(!JSON.stringify(first).includes(secret))
assert.equal(first.site.content.name, 'Nom modifié')
await call('anon', 'projects', 'POST', { action: 'redeem', token: issue.token }, 410)
const issue2 = await call('a', 'projects', 'PUT', { action: 'issue', id, revision: issue.revision })
const revoked = await call('a', 'projects', 'PUT', { action: 'revoke', id, revision: issue2.revision })
await call('anon', 'projects', 'POST', { action: 'redeem', token: issue2.token }, 410)
console.log(
  'Lecture sur invitation filtrée, jeton absent de la réponse privée, réutilisation et révocation refusées.',
)
for (const r of [revoked, copy]) {
  const archived = await call('a', 'projects', 'PUT', { id: r.id, action: 'archive', revision: r.revision })
  await call('anon', 'projects?publication=' + r.id, 'GET', undefined, 404)
  await call('a', 'projects', 'DELETE', { id: r.id, revision: archived.revision })
}
assert.equal((await call('a', 'projects')).length, 0)
console.log('Retrait lors de l’archivage et suppression des deux instances de test OK')
