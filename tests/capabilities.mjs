// No UNION service is used. Exercise the proposed port with a bounded, synthetic host contract.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assemble } from '../lib/one-catalog.js'
import { changeInstrument, restoreVersion, saveVersion, neutralSite } from '../lib/universes.js'
import { resourceState, resolveDependencies } from '../lib/instruments.js'
import { publicSite, fromBundle, bundle } from '../lib/model.js'
import { openInAimeOne, installInUnion, unionCatalogue } from '../lib/union.js'
const c = assemble(JSON.parse(readFileSync('docs/catalogue-one.json')))
const sample = c.models.find((m) => m.id === 'halle').site
const base = structuredClone(sample)
const tool = c.instruments.find((i) => i.id === 'calendar')
for (const i of c.instruments) {
  assert(i.contract && i.license && i.author && i.demonstration?.hint && i.procedures?.uninstall)
  assert(i.parameters && i.dependencies && i.compatibility && i.bindings && i.tests && i.permissions)
  if (i.ready) assert(resolveDependencies(c, i.id).at(-1).id === i.id)
}
const change = (site, id, op, settings = {}) =>
  changeInstrument(
    site,
    {
      kind: 'instrument',
      resource: id,
      operation: op,
      settings,
      approved: true,
      targetVersion: c.instruments.find((i) => i.id === id)?.version,
      expectedPin: site.library.instruments.find((i) => i.id === id)?.version || null,
    },
    c,
  )
assert.equal(resourceState(tool, base.library), 'update')
assert.throws(() => resolveDependencies({ ...c, instruments: [tool] }, 'calendar'))
assert.throws(() => resolveDependencies({ ...c, schemas: {} }, 'calendar'))
assert.throws(() => resolveDependencies(c, 'admin'))
assert.throws(() => resolveDependencies(c, 'form'))
const history = saveVersion([], base, 'Avant', c.schemas)
const updated = change(base, 'calendar', 'update', { weekStart: 'sunday' })
assert.equal(resourceState(tool, updated.library), 'installed')
assert.deepEqual(updated.content, sample.content)
assert.deepEqual(restoreVersion(history, history[0].id, c.schemas).library, base.library)
const migrated = fromBundle(bundle(updated, 'halle', 2, c.schemas, true), c.schemas)
assert.equal(migrated.library.instruments.find((i) => i.id === 'calendar').settings.weekStart, 'sunday')
assert.throws(() => change(updated, 'collections', 'uninstall'))
assert.throws(() => change(updated, 'calendar', 'configure', { script: 'refusé' }))
const detached = change(updated, 'calendar', 'uninstall')
assert.deepEqual(updated.content, detached.content)
assert(!detached.library.instruments.find((i) => i.id === 'calendar'))
assert.equal(detached.style.program, 'liste')
const next = change(detached, 'calendar', 'install')
assert.equal(next.pages.filter((p) => p.id === 'programmation').length, 1)
assert.deepEqual(next.content, base.content)
const removed = change(next, 'cartography', 'uninstall')
assert.equal(removed.content.places.length, base.content.places.length)
assert(!publicSite(removed, c.schemas).pages.some((p) => p.id === 'carte'))
assert(removed.pages.some((p) => p.id === 'carte'))
const fresh = neutralSite(c, 'Test')
for (const i of c.instruments.filter((i) => i.ready)) {
  const installed = change(fresh, i.id, 'install')
  const uninstalled = change(installed, i.id, 'uninstall')
  assert.deepEqual(uninstalled.content, fresh.content)
  assert(!uninstalled.library.instruments.some((p) => p.id === i.id))
}
console.log(
  'Configurations : contrat des instruments, migration Calendrier, retour arrière, export, protection des dépendances et retrait sans perte.',
)
const publicData = unionCatalogue(c, { schemas: 'events', activity: 'mariage' })
assert.equal(publicData.connected, false)
assert.equal(publicData.schemas.length,11)
assert(!publicData.schemas.some(s=>s.fields.includes('contact')))
assert(publicData.schemas.find(s=>s.id==='events').relations.some(r=>r.field==='place'&&r.to==='places'))
assert(!('projects' in publicData))
assert(!JSON.stringify(publicData).includes('Camille'))
assert.equal(publicData.instruments.find((i) => i.id === 'cartography').state, 'incompatible')
assert(publicData.instruments.find((i) => i.id === 'calendar').state === 'available')
const permissions = [
  'editor:open',
  'draft:read',
  'draft:write',
  'draft:validate',
  'instrument:install',
  'publish:confirm',
  'draft:compose',
  'read:visible:events',
  'collection:read',
]
const shared = {
  organizationId: 'org1',
  surfaces: ['pages', 'instruments', 'collections'],
  instruments: ['calendar', 'collections'],
  collections: ['events'],
}
const fixture = {
  identity: { id: 'person1', verified: true, organizations: ['org1'] },
  space: {
    ...shared,
    id: 'same-space',
    ownerId: 'other',
    collaborators: ['person1'],
    permissions,
    orgPermissions: permissions,
    revision: 3,
  },
  grant: {
    ...shared,
    id: 'grant1',
    subjectId: 'person1',
    issuer: 'UNION',
    audience: 'aime-one',
    issuedAt: Date.now() - 100,
    expiresAt: Date.now() + 100000,
    revoked: false,
    scopes: permissions,
    projectId: 'same-space',
  },
}
let rights = structuredClone(fixture)
let calls = []
const adapter = {
  resolveAccess: async () => rights,
  execute: async (message) => {
    calls.push(message)
    return message.projectId
  },
}
await assert.rejects(() => openInAimeOne(null, 'same-space'))
await assert.rejects(() => openInAimeOne(adapter, 'other-space'))
for (const deny of [
  (r) => (r.identity.verified = false),
  (r) => (r.identity.organizations = []),
  (r) => (r.grant.revoked = true),
  (r) => (r.grant.expiresAt = Date.now() - 10),
  (r) => (r.grant.subjectId = 'other'),
  (r) => (r.space.orgPermissions = []),
  (r) => (r.space.collaborators = []),
]) {
  rights = structuredClone(fixture)
  deny(rights)
  await assert.rejects(() => openInAimeOne(adapter, 'same-space'))
}
rights = structuredClone(fixture)
const editor = await openInAimeOne(adapter, 'same-space')
assert.equal(await editor.execute('draft:read'), 'same-space')
await assert.rejects(() =>
  editor.execute('publish:confirm', { explicit: false, revision: 3, validationId: 'check' }),
)
await assert.rejects(() => editor.execute('collection:read', { collection: 'people' }))
await assert.rejects(() => editor.execute('draft:write', { surface: 'pages', patch: {}, revision: 2 }))
const request = {
  operation: 'instrument:install',
  confirmed: true,
  instrumentId: 'calendar',
  version: tool.version,
  revision: 3,
}
assert.equal(await installInUnion(adapter, 'same-space', request, c), 'same-space')
assert.equal(calls.at(-1).args.target, 'draft')
assert.deepEqual(calls.at(-1).collections, ['events'])
rights.grant.revoked = true
await assert.rejects(() => editor.execute('draft:read'))
await assert.rejects(() => installInUnion(adapter, 'same-space', request, c))
assert.equal(calls.length, 2)
rights=structuredClone(fixture)
rights.space.ownerId=rights.identity.id
rights.space.collaborators=[]
assert.equal((await openInAimeOne(adapter,'same-space')).projectId,'same-space')
rights.grant.collections=[]
await assert.rejects(()=>installInUnion(adapter,'same-space',request,c))
rights=structuredClone(fixture);rights.space.orgPermissions=permissions.filter(s=>s!=='draft:compose')
await assert.rejects(()=>installInUnion(adapter,'same-space',request,c))
assert.equal(calls.length,2)
console.log(
  'Contrat local uniquement : espace inchangé, cloisonnement des champs, refus des portées interdites, révisions périmées et droits révoqués. Aucun accès UNION.',
)
