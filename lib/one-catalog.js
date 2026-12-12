import { createHash } from 'node:crypto'
import { bucket } from './vault.js'
import { describeInstrument } from './instruments.js'
import { schemas, scenarios, sourceHash, assemblies } from './factories.js'
import {
  addedScenarios,
  makeManifest,
  engineVersion,
  emptyManager,
  installUniverse,
  createProjectFromUniverse,
} from './universes.js'
import { fromBundle, publicSite, cleanSite } from './model.js'
// Reproducible fingerprint of the approved public descriptors. Never interpret arbitrary rows as code.
export function fingerprint(rows) {
  const canon = (v) =>
    Array.isArray(v)
      ? v.map(canon)
      : v && typeof v === 'object'
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, canon(v[k])]),
          )
        : v
  return createHash('sha256')
    .update(JSON.stringify(canon(rows)))
    .digest('hex')
}
export function assemble(rows) {
  const type = (k) =>
    rows.filter((r) => r.kind === k).map((r) => ({ ...r, ...r.attrs, compatibility: '^1.0.0' }))
  const cat = {
    schemas,
    playlist: rows.find((r) => r.id === 'playlist')?.attrs.scenario,
    scenarios: [...scenarios, ...addedScenarios],
    sourceHash,
    version: engineVersion,
    plans: type('plan'),
    future: type('future'),
    designs: type('design'),
    instruments: type('instrument').map(({ attrs, scenario, ...t }) => ({
      ...t,
      contract: `aime.${t.id}/1`,
      ready: t.ready !== false,
      requires: t.requires || [],
      schemas: t.schemas || [],
      tests: t.tests || ['tools'],
    })),
  }
  cat.universes = type('universe').map((r) => makeManifest(r, cat))
  cat.models = type('template').map((r) => {
    const a = assemblies[r.id]
    if (!a) throw Error('Unknown configuration')
    const site = fromBundle({ format: 'aime-studio-import/v1', kind: 'config-collections', ...a }, schemas)
    const pack = cat.universes.find((x) => x.id === r.universe)
    if (pack)
      site.library = {
        universes: [pack],
        instruments: pack.instruments.map((i) => ({ id: i.id, version: i.version.slice(1) })),
      }
    return {
      ...r,
      site: publicSite(site, schemas),
      subtitle: r.description,
      tests: ['create', 'clone', 'config-switch'],
    }
  })
  cat.examples = type('example').map((r) => {
    const model = cat.models.find((m) => m.id === r.origin && r.origin !== 'starter')
    if (model) return { ...r, site: model.site, clip: model.clip, subtitle: r.description, tests: model.tests }
    const reg = installUniverse(emptyManager(), r.universe, cat)
    const s = createProjectFromUniverse(reg, [r.universe], r.name, cat)
    s.content.description = r.tagline
    s.hero.frames = [{ id: r.cover, caption: r.description }]
    s.hero.titleLines = r.heading || r.name
    s.hero.kickerA = r.kicker || ''
    s.hero.ctaPrimary = r.action || ''
    s.hero.primary = r.destination || ''
    s.style.shade = 26
    if (r.body) s.pages[0].body = r.body
    if (r.art === 'vows') {
      s.style.position = 73
      s.sections = s.sections.filter((b) => b.kind !== 'gallery')
      for (const b of s.sections)
        if (b.kind === 'programme-preview')
          b.heading = { fr: 'Les temps forts', en: 'Highlights', nl: 'Hoogtepunten' }
    }
    if (r.events) s.content.events = r.events
    if (r.media) s.content.media = r.media
    // Generated IDs are appropriate for new projects but catalogue examples must be reproducible.
    s.sections.forEach((section, index) => {
      section.id = `example-${r.id}-${section.kind}-${index}`
    })
    return {
      ...r,
      site: publicSite(cleanSite(s, schemas), schemas),
      subtitle: r.description,
      tests: ['coexist', 'tools'],
    }
  })
  // Do not rewrite the versions pinned in historical templates when a driver is released.
  cat.instruments = cat.instruments.map((tool) => describeInstrument(tool, cat))
  return cat
}
export async function catalogue(db) {
  // No runtime fallback to an untrusted public table, including on network failure.
  const archive = db.storage.from(bucket),
    path = `official/${[...approved][0]}.json`
  const cached = await archive.download(path)
  if (cached.error || !cached.data) throw Error('Missing private catalogue')
  const frozen = JSON.parse(await cached.data.text())
  if (!approved.has(fingerprint(frozen))) throw Error('Unverified catalogue')
  return assemble(frozen)
}
// Only called by the one-time provisioning tool, never by the public API.
export async function provisionCatalogue(db) {
  const archive = db.storage.from(bucket),
    path = `official/${[...approved][0]}.json`
  const { data, error } = await db
    .from('one_resources')
    .select('id,rank,kind,name,description,attrs,author,version,license')
    .order('rank', { ascending: true })
  if (error) throw error
  if (!approved.has(fingerprint(data))) throw Error('Unverified catalogue')
  const stored = await archive.upload(path, Buffer.from(JSON.stringify(data)), {
    contentType: 'application/json',
    upsert: false,
  })
  if (stored.error && !/exists|duplicate|conflict/i.test(stored.error.message)) throw stored.error
  return catalogue(db)
}
export const approvedDigest = 'cccc0ed91b24fdb7ba57bb7dc3094e03b8002f3d5287fffac4096c1f4a1f73c7'
const approved = new Set([approvedDigest])
