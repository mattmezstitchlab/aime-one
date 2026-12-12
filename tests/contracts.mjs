import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { protectDraft, readPrivate, seal, reveal } from '../lib/envelopes.js'
import { createNativeStore, officialSnapshot, activeTheme, resolveTokens, compose } from '../lib/native.js'
import { schemas, assemblies, scenarios } from '../lib/factories.js'
import {
  fromBundle,
  bundle,
  entries,
  cleanSite,
  publicSite,
  releaseOf,
  structure,
  search,
  itinerary,
  economic,
} from '../lib/model.js'
const get = (k) =>
  fromBundle({ format: 'aime-studio-import/v1', kind: 'config-collections', ...assemblies[k] }, schemas)
assert.equal(scenarios.length, 14)
assert.equal(Object.keys(assemblies).length, 5)
assert.equal(Object.keys(schemas).length, 11)
for (const id of Object.keys(assemblies)) {
  const site = get(id)
  const a = publicSite(site, schemas)
  const b = fromBundle(bundle(site, id, 0, schemas, true), schemas)
  assert.equal(entries(a).length, entries(b).length)
  assert.deepEqual(publicSite(b, schemas).content, a.content)
  console.log(id, entries(a).length, 'fiches', a.pages.length, 'pages', a.sections.length, 'sections')
}
const master = get('starter')
assert.equal(entries(master).length, 0)
assert.throws(() => cleanSite({ ...master, pages: [...master.pages, { id: 'collection:inconnue' }] }, schemas))
const a = get('montnoir')
const c = structure(a, master, 'Sans données', schemas)
assert(!entries(c).length)
assert.equal(search(a, 'concert en été').length > 0, true)
assert(itinerary(a, 'ete', 'family', 'music').length > 0)
a.privateNotes = 'JAMAIS'
a.content.places[1]._private = true
a.content.events[0].archived = true
a.content.people[0].contact = 'JAMAIS'
a.content.events[1].desc = 'AVANT'
const pub = releaseOf(a, 0, schemas)
a.content.events[1].desc = 'APRÈS'
assert(!JSON.stringify(pub).includes('JAMAIS'))
assert(!JSON.stringify(pub).includes('APRÈS'))
assert(!pub.published.content.events.find((e) => e.id === a.content.events[1].id).place)
assert.equal(pub.published.content.events.length, 7)
assert.throws(() => cleanSite({ ...a, hero: { ...a.hero, videoUrl: 'javascript:alert(0)' } }, schemas))
assert.throws(() => fromBundle({ format: 'aime-studio-import/v1', collections: { hack: [] } }, schemas))
assert.equal(economic(25000, 35, 8, 65).total, 1083000)
const store = createNativeStore()
store.getState().adopt({ id: 'test', site: a, status: 'draft' })
store.getState().editSite((site) => (site.content.name = 'Édition'))
store.getState().undo()
assert.equal(store.getState().projects[0].site.content.name, a.content.name)
store.getState().redo()
assert.equal(store.getState().projects[0].site.content.name, 'Édition')
const s = officialSnapshot(),
  ds = resolveTokens(s.tokens, activeTheme(s), null)
assert.equal(ds.get('font.family.sans').value, 'Outfit')
console.log(
  'Design System',
  s.activeThemeId,
  s.components.length,
  ds.get('color.bg').value,
  ds.get('color.fg').value,
)
const p = compose({ text: 'Un lieu pour la musique, un agenda et des spectacles', freedom: 50, images: [] })
assert(p.site.pages.length > 0 && p.plan.modules.includes('events'))
console.log('Composer', p.plan.pages)
// Test de cloisonnement hors ligne : clé de test éphémère, jamais utilisée pour contacter un service.
const random = () => randomBytes(32).toString('hex')
process.env.SUPABASE_SERVICE_ROLE_KEY = random()
const scope = random(),
  session = random()
const record = { id: 'test', origin: 'atelier', archived: false, edition: 0, revision: 2, draft: a }
const encrypted = { ...record, draft: protectDraft(record, scope, session) }
assert.equal(readPrivate(encrypted, scope, session).draft.privateNotes, a.privateNotes)
assert.throws(() => readPrivate(encrypted, scope, random()))
assert.throws(() => readPrivate({ ...encrypted, revision: 3 }, scope, session))
assert.throws(() => readPrivate(encrypted, random(), session))
const publication = seal(pub.published, 'published', scope, 'test:1')
assert.deepEqual(reveal(publication, 'published', scope, 'test:1'), pub.published)
assert.throws(() => reveal(publication, 'published', scope, 'test:2'))
console.log('Contrats, historique et cloisonnement des enveloppes validés')
