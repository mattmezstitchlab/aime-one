// Declarative extensions only. The same contract runs in System Health and on the server.
import { cleanSite, sections, links, text, views } from './model.js'
import {
  supports,
  resolveDependencies,
  configurePin,
  detachInstrument,
  pinOf,
  resourceState,
} from './instruments.js'
export const engineVersion = '1.0.0'
export const format = 'aime-one/universe/v1'
export const addedScenarios = [
  { id: 'neutral', label: 'Neutralité du noyau et des univers' },
  { id: 'manifest', label: 'Manifestes et refus des contrats incompatibles' },
  { id: 'lifecycle', label: 'Registre, installation et mise à jour' },
  { id: 'coexist', label: 'Isolation des créations et composition des univers' },
  { id: 'tools', label: 'Installation des instruments et rendu' },
  { id: 'versions', label: 'Versions, restauration et export indépendant' },
  { id: 'playlist', label: 'Playlist · causalité, droits fictifs et annulation' },
]
const semver = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/
const slug = /^[a-z][a-z0-9-]{1,59}$/
const ok = (v, message) => {
  if (!v) throw new Error(message)
}
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const label = (v, max = 120) =>
  typeof v === 'string' &&
  !!v.trim() &&
  v.length <= max &&
  !/[<>\u0000-\u0008]|(?:javascript|data|vbscript):/i.test(v)
const known = (o, key) => Object.hasOwn(o, key)
function compare(a, b) {
  const x = a.split('.').map(Number),
    y = b.split('.').map(Number)
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}
export function compatible(actual, required) {
  return supports(actual, required)
}
function keys(obj, allowed) {
  ok(
    plain(obj) && Object.keys(obj).every((k) => allowed.includes(k)),
    'Propriété ou exécutable non autorisé : ' +
      (plain(obj) ? Object.keys(obj).find((k) => !allowed.includes(k)) : 'objet attendu'),
  )
}
function list(arr, max, what) {
  ok(Array.isArray(arr) && arr.length <= max, what + ' : liste attendue, maximum ' + max)
  return arr
}
function ids(arr) {
  const names = arr.map((a) => a.id)
  ok(
    names.every((k) => typeof k === 'string' && slug.test(k) && !known(Object.prototype, k)) &&
      new Set(names).size === names.length,
    'Identifiant invalide ou en double.',
  )
}
export function validateUniverse(m, cat, internal = false) {
  const errors = [],
    matches = []
  try {
    ok(plain(m) && JSON.stringify(m).length <= 65536, 'Manifeste JSON trop volumineux ou absent.')
    keys(m, [
      'format',
      'id',
      'name',
      'description',
      'author',
      'version',
      'license',
      'notice',
      'preview',
      'dependencies',
      'instruments',
      'permissions',
      'schemas',
      'relations',
      'pages',
      'sections',
      'settings',
      'tests',
    ])
    ok(m.format === format, `Format pris en charge : ${format}. Aucune conversion automatique.`)
    ids([m])
    ok(
      label(m.name, 80) && label(m.author) && label(m.description, 800) && label(m.preview, 240),
      'Nom, auteur, description et aperçu textuel requis.',
    )
    ok(typeof m.version === 'string' && semver.test(m.version), 'Version sémantique requise : X.Y.Z.')
    ok(
      ['MIT', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0'].includes(m.license) ||
        (internal && m.license === 'AIME-Demo'),
      'Licence absente ou non admise pour ce paquet.',
    )
    ok(
      typeof m.notice === 'string' && m.notice.length > 0 && m.notice.length < 12000,
      'Mention de licence obligatoire.',
    )
    if (m.license !== 'AIME-Demo' && m.license !== 'CC0-1.0')
      ok(
        /copyright/i.test(m.notice) && m.notice.length > 120,
        'La notice de licence et le copyright complets doivent être inclus.',
      )
    if (m.license === 'MIT')
      ok(
        /permission is hereby granted/i.test(m.notice) &&
          /without warranty/i.test(m.notice) &&
          /substantial portions/i.test(m.notice),
        'La notice MIT est incomplète.',
      )
    const perms = list(m.permissions, 4, 'Permissions')
    ok(
      perms.includes('project:compose') &&
        perms.every((k) => ['project:compose', 'collections:read', 'media:display'].includes(k)) &&
        new Set(perms).size === perms.length,
      'Permission interdite ou project:compose absent.',
    )
    ok(plain(m.schemas), 'Schémas requis.')
    for (const [k, fields] of Object.entries(m.schemas)) {
      ok(known(cat.schemas, k), 'Collection inconnue : ' + k)
      const def = cat.schemas[k]
      list(fields, 50, k)
      ok(
        fields.includes(def.titleKey) &&
          new Set(fields).size === fields.length &&
          fields.every((f) => def.fields.includes(f)),
        'Contrat de champs incompatible : ' + k,
      )
    }
    if (Object.keys(m.schemas).length)
      ok(perms.includes('collections:read'), 'La lecture de collections doit être déclarée.')
    for (const r of list(m.relations, 30, 'Relations')) {
      keys(r, ['from', 'field', 'to'])
      ok(
        known(m.schemas, r.from) &&
          known(m.schemas, r.to) &&
          m.schemas[r.from].includes(r.field) &&
          known(links, r.field) &&
          links[r.field] === r.to,
        'Relation non résolue ou cible non admise.',
      )
    }
    ok(
      new Set(m.relations.map((r) => r.from + '.' + r.field)).size === m.relations.length,
      'Relation en double.',
    )
    for (const [type, fields] of Object.entries(m.schemas))
      for (const field of fields)
        if (known(links, field))
          ok(
            m.relations.some((r) => r.from === type && r.field === field && r.to === links[field]),
            'Relation obligatoire manquante : ' + type + '.' + field,
          )
    const deps = list(m.dependencies, 8, 'Dépendances')
    ids(deps)
    ok(
      deps.some((d) => d.id === 'aime-core'),
      'Dépendance aime-core requise.',
    )
    for (const dep of deps) {
      keys(dep, ['id', 'version'])
      ok(
        dep.id === 'aime-core' && compatible(engineVersion, dep.version),
        'Version du moteur ou dépendance incompatible : ' + dep.id,
      )
    }
    const tools = list(m.instruments, 40, 'Instruments')
    ids(tools)
    for (const ref of tools) {
      keys(ref, ['id', 'version', 'contract'])
      const t = cat.instruments.find((x) => x.id === ref.id)
      const requiredFields = {
        calendar: ['events', 'date'],
        agenda: ['events', 'date'],
        timeline: ['events', 'date'],
        dial: ['events', 'season'],
        cartography: ['places', 'lat', 'lng'],
        discovery: ['events', 'cat', 'season', 'pub'],
      }[ref.id]
      const acceptsFields =
        !requiredFields || requiredFields.slice(1).every((f) => m.schemas[requiredFields[0]]?.includes(f))
      const accepted =
        t &&
        t.ready &&
        acceptsFields &&
        ref.contract === t.contract &&
        compatible(t.version, ref.version) &&
        t.schemas.every((k) => known(m.schemas, k)) &&
        t.requires.every((k) => tools.some((dep) => dep.id === k))
      matches.push({ id: ref.id, matched: !!accepted, version: t?.version })
      if (!accepted) errors.push('Contrat, schéma ou dépendances incompatibles : ' + ref.id)
    }
    const pages = list(m.pages, 30, 'Pages')
    ok(
      pages.some((p) => p.id === 'accueil') && new Set(pages.map((p) => p.id)).size === pages.length,
      'Accueil requis, identifiants de pages uniques.',
    )
    if (pages.some((p) => p.id === 'carte'))
      ok(
        tools.some((ref) => ref.id === 'cartography'),
        'La page carte requiert la cartographie.',
      )
    if (pages.some((p) => p.id === 'programmation'))
      ok(
        tools.some((ref) => cat.instruments.find((t) => t.id === ref.id)?.view),
        'La programmation requiert un instrument de temps.',
      )
    if (tools.some((ref) => ['gallery', 'mosaic', 'communication'].includes(ref.id)))
      ok(perms.includes('media:display'), 'Affichage des médias non déclaré.')
    for (const p of pages) {
      keys(p, ['id', 'name'])
      ok(
        label(p.name, 65) &&
          typeof p.id === 'string' &&
          (['accueil', 'programmation', 'carte', 'territoire', 'sejours'].includes(p.id) ||
            /^page-[a-z0-9-]{1,55}$/.test(p.id) ||
            (p.id.startsWith('collection:') && known(m.schemas, p.id.slice(11)))),
        'Page non prise en charge.',
      )
      const need = { programmation: 'events', carte: 'places', territoire: 'places', sejours: 'places' }[p.id]
      if (need) ok(known(m.schemas, need), 'La page ' + p.id + ' requiert ' + need)
    }
    for (const section of list(m.sections, 40, 'Compositions')) {
      keys(section, ['kind', 'page', 'name'])
      ok(
        label(section.name, 120) && known(sections, section.kind) && pages.some((p) => p.id === section.page),
        'Composition ou page cible invalide.',
      )
      if (section.kind !== 'text')
        ok(
          tools.some((ref) => cat.instruments.find((i) => i.id === ref.id)?.block === section.kind),
          'Composition sans instrument : ' + section.kind,
        )
    }
    keys(m.settings, ['center', 'view'])
    ok(
      typeof m.settings.center === 'boolean' && views.includes(m.settings.view),
      'Réglages initiaux non valides.',
    )
    const tests = list(m.tests, 40, 'Tests')
    ok(tests.length && tests.every((k) => cat.scenarios.some((s) => s.id === k)), 'Test non référencé.')
  } catch (e) {
    errors.push(e.message)
  }
  return { ok: errors.length === 0, errors, matches }
}
export const emptyManager = () => ({ installed: {}, custom: {}, favorites: [], theme: 'light', licenses: {} })
export const universes = (cat, reg) => [...cat.universes, ...Object.values(reg.custom)]
function trusted(m, cat, internal = false) {
  const r = validateUniverse(m, cat, internal)
  ok(r.ok, r.errors.join(' '))
  return structuredClone(m)
}
function resolve(reg, id, cat) {
  const m = universes(cat, reg).find((u) => u.id === id)
  ok(m, 'Univers non enregistré.')
  return trusted(
    m,
    cat,
    cat.universes.some((u) => u.id === id),
  )
}
export function registerUniverse(reg, manifest, cat) {
  const m = trusted(manifest, cat)
  ok(
    ![...universes(cat, reg), ...cat.instruments, ...cat.models, ...cat.designs, ...cat.future].some(
      (x) => x.id === m.id,
    ),
    'Identifiant réservé ou déjà enregistré. Utilisez une mise à jour pour un paquet externe existant.',
  )
  ok(Object.keys(reg.custom).length < 32, 'Limite de 32 univers externes atteinte.')
  return { ...reg, custom: { ...reg.custom, [m.id]: m } }
}
export function installUniverse(reg, id, cat) {
  const m = resolve(reg, id, cat)
  return { ...reg, installed: { ...reg.installed, [id]: m.version } }
}
export function updateUniverse(reg, manifest, cat) {
  const m = trusted(manifest, cat),
    before = reg.custom[m.id]
  ok(
    before && before.author === m.author && before.license === m.license,
    'La mise à jour doit conserver identifiant, auteur et licence d’un univers externe.',
  )
  ok(compare(m.version, before.version) > 0, 'Une version strictement supérieure est requise.')
  const next = { ...reg, custom: { ...reg.custom, [m.id]: m } }
  return reg.installed[m.id] ? installUniverse(next, m.id, cat) : next
}
export function exportUniverse(reg, id, cat) {
  return resolve(reg, id, cat)
}
export function uninstallUniverse(reg, id, cat) {
  resolve(reg, id, cat)
  const next = structuredClone(reg)
  delete next.installed[id]
  return next
}
export function neutralSite(cat, name) {
  const base = cat.models.find((x) => x.id === 'starter')
  ok(base, 'Configuration de départ absente.')
  ok(label(name, 140), 'Nom de projet invalide.')
  const site = cleanSite(base.site, cat.schemas)
  const c = site.content
  for (const k of Object.keys(cat.schemas)) c[k] = []
  Object.assign(c, {
    name: name.trim(),
    description: '',
    signature: '',
    logo: 'minimal',
    seo: { title: '', description: '', keywords: '' },
  })
  site.pages = site.pages.filter((p) => p.id === 'accueil')
  site.sections = []
  site.routes = []
  site.modules = {}
  site.privateNotes = ''
  site.library = { universes: [], instruments: [] }
  Object.assign(site.hero, {
    kickerA: '',
    kickerB: '',
    titleLines: '',
    frames: [],
    videoUrl: '',
    ctaPrimary: '',
    ctaSecondary: '',
  })
  return site
}
function page(site, id, name) {
  if (!site.pages.some((p) => p.id === id))
    site.pages.push({ id, slug: id === 'accueil' ? '' : id, name, children: [], visible: true, body: '' })
}
function block(site, kind, where = 'accueil', name = sections[kind]) {
  if (!site.sections.some((b) => b.page === where && b.kind === kind))
    site.sections.push({
      id: crypto.randomUUID(),
      kind,
      page: where,
      name,
      visible: true,
      heading: '',
      body: '',
      limit: 5,
    })
}
export function installInstrument(draft, id, cat, compose = false, stack = []) {
  const tool = cat.instruments.find((x) => x.id === id)
  ok(tool && tool.ready, 'Instrument non validé.')
  ok(!stack.includes(id), 'Dépendance cyclique.')
  if (!stack.length) resolveDependencies(cat, id)
  let s = structuredClone(draft)
  s.library ??= { universes: [], instruments: [] }
  for (const need of tool.requires) s = installInstrument(s, need, cat, true, [...stack, id])
  const installed = s.library.instruments.find((x) => x.id === id)
  if (installed) ok(compare(tool.version, installed.version) >= 0, 'Retour de version interdit.')
  s.library.disabled = (s.library.disabled || []).filter((k) => k !== id)
  s.library.instruments = s.library.instruments
    .filter((x) => x.id !== id)
    .concat({ ...installed, id, version: tool.version })
  if (tool.module) s.modules[tool.module] = true
  if (!compose) {
    if (tool.view) {
      page(s, 'programmation', 'Programme')
      s.style.program = tool.view
    }
    if (tool.page) page(s, tool.page, tool.page === 'carte' ? 'Carte' : tool.name)
    else if (tool.block) block(s, tool.block)
    if (['accessibility', 'multilingual'].includes(id)) s.style.nav = true
  }
  return cleanSite(s, cat.schemas)
}
// Only called on a server-authorized draft or on an isolated, in-memory demo.
export function changeInstrument(site, request, cat) {
  const tool = cat.instruments.find((t) => t.id === request.resource)
  ok(tool?.ready && request.kind === 'instrument', 'Instrument indisponible pour ce projet.')
  ok(request.approved === true, 'Consentement explicite requis.')
  ok(tool.version === request.targetVersion, 'La version du catalogue a changé. Rouvrez la fiche.')
  const current = pinOf(site, tool.id)
  ok((current?.version || null) === request.expectedPin, 'La version installée a changé. Rouvrez le projet.')
  if (request.operation === 'uninstall') return cleanSite(detachInstrument(site, tool.id, cat), cat.schemas)
  const status = resourceState(tool, site.library, cat.version)
  const expected = { available: 'install', installed: 'configure', update: 'update' }[status]
  ok(expected && request.operation === expected, 'Opération incompatible avec l’état de cette installation.')
  const next = installInstrument(site, tool.id, cat)
  return cleanSite(configurePin(next, tool, request.settings || {}), cat.schemas)
}
export function createProjectFromUniverse(reg, selection, name, cat, initial = null) {
  list(selection, 8, 'Univers')
  ok(
    selection.length && new Set(selection).size === selection.length,
    'Choisissez un ou plusieurs univers distincts.',
  )
  let s = initial ? cleanSite(initial, cat.schemas) : neutralSite(cat, name)
  s.library ??= { universes: [], instruments: [] }
  for (const [n, id] of selection.entries()) {
    const m = resolve(reg, id, cat)
    ok(reg.installed[id] === m.version, 'Installez cette version avant de créer un projet.')
    if (!initial && n === 0) {
      s.style.center = m.settings.center
      s.style.program = m.settings.view
    }
    for (const ref of m.instruments) s = installInstrument(s, ref.id, cat, true)
    for (const p of m.pages) page(s, p.id, p.name)
    for (const b of m.sections) block(s, b.kind, b.page, b.name)
    s.library.universes = s.library.universes
      .filter((x) => x.id !== id)
      .concat({
        id: m.id,
        version: m.version,
        name: m.name,
        author: m.author,
        license: m.license,
        notice: m.notice,
      })
  }
  return cleanSite(s, cat.schemas)
}
export function applyResource(site, kind, id, cat, reg) {
  if (kind === 'universe') return createProjectFromUniverse(reg, [id], site.content.name, cat, site)
  if (kind === 'instrument') return installInstrument(site, id, cat)
  const design = cat.designs.find((x) => x.id === id)
  ok(kind === 'design' && design, 'Ressource non disponible.')
  return cleanSite({ ...site, style: { ...site.style, tone: design.tone } }, cat.schemas)
}
export function saveVersion(list, site, name, schemas) {
  ok(label(name, 90), 'Donnez un nom à cette version.')
  return [
    {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      name: name.trim(),
      snapshot: cleanSite(site, schemas),
    },
    ...list,
  ].slice(0, 12)
}
export function restoreVersion(list, id, schemas) {
  const v = list.find((x) => x.id === id)
  ok(v, 'Version introuvable.')
  return cleanSite(v.snapshot, schemas)
}
export function makeManifest(row, cat) {
  const a = row.attrs,
    used = new Set(a.collections || []),
    needs = new Set()
  function add(id) {
    if (needs.has(id)) return
    const t = cat.instruments.find((i) => i.id === id)
    ok(t?.ready, 'Instrument absent : ' + id)
    needs.add(id)
    t.requires.forEach(add)
    t.schemas.forEach((k) => used.add(k))
  }
  a.tools.forEach(add)
  const schemas = {},
    relations = []
  for (const key of used) {
    schemas[key] = cat.schemas[key].fields
    for (const field of schemas[key])
      if (known(links, field)) {
        const to = links[field]
        used.add(to)
        relations.push({ from: key, field, to })
      }
  }
  const names = {
    accueil: 'Accueil',
    carte: 'Carte',
    programmation: 'Programme',
    territoire: 'Lieux',
    sejours: 'Séjours',
  }
  const result = {
    format,
    id: row.id,
    name: row.name,
    author: row.author,
    version: row.version,
    description: row.description,
    license: row.license,
    notice: 'AIME ONE · configuration de démonstration, droits commerciaux non attribués.',
    preview: row.description,
    dependencies: [{ id: 'aime-core', version: '^1.0.0' }],
    instruments: [...needs].map((id) => {
      const t = cat.instruments.find((i) => i.id === id)
      return { id, version: '^' + t.version, contract: t.contract }
    }),
    permissions: ['project:compose', 'collections:read', 'media:display'],
    schemas,
    relations,
    pages: a.pages.map((id) => ({ id, name: names[id] || text(cat.schemas[id.slice(11)]?.label) })),
    sections: a.sections.map((kind) => ({ kind, page: 'accueil', name: sections[kind] })),
    settings: { view: a.view || 'liste', center: !!a.center },
    tests: ['neutral', 'lifecycle', 'coexist', 'tools'],
  }
  return trusted(result, cat, true)
}
