import assert from 'node:assert/strict'
const base = process.argv[2]
assert(base?.startsWith('https://') && !base.includes('grok.me'))
let capability = ''
async function request(path, method = 'GET', body, status = 200) {
  const res = await fetch(base + '/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: capability, Origin: base },
    body: body && JSON.stringify(body),
  })
  const cookie = res.headers.get('set-cookie')
  if (cookie) capability = cookie.split(';')[0]
  const data = await res.json()
  assert.equal(res.status, status, `${path}: ${res.status} ${data.error || ''}`)
  return data
}
const catalog = await request('catalogue')
const port = await request('union?activity=mariage&schemas=events')
assert.equal(port.connected, false)
assert.equal(port.instruments.find((t) => t.id === 'calendar').state, 'available')
assert.equal(port.instruments.find((t) => t.id === 'cartography').state, 'incompatible')
assert.equal(port.instruments.length, catalog.instruments.length)
assert(!port.models && !port.examples && !port.projects && !capability)
await request('union?subjectId=invalid', 'GET', undefined, 400)
await request('union', 'POST', { operation: 'editor:open' }, 501)
console.log('Catalogue public sans session, filtres de schémas et refus des requêtes privées UNION vérifiés.')
await request('projects')
const ids = []
const get = (id) => request('projects?id=' + id)
const newProject = async (name, universes) => {
  const row = await request('projects', 'POST', { action: 'from-universe', name, universes }, 201)
  ids.push(row.id)
  return get(row.id)
}
const update = async (project, action, extra = {}) => {
  await request('projects', 'PUT', { id: project.id, revision: project.revision, action, ...extra })
  return get(project.id)
}
try {
  for (const id of ['territoires', 'mariage']) await request('universes', 'PUT', { action: 'install', id })
  let a = await newProject('Projet territorial', ['territoires']),
    b = await newProject('Projet Mariage natif', ['mariage'])
  assert.notEqual(a.id, b.id)
  const before = JSON.stringify(a)
  b.draft.content.events.push({
    id: 'jour',
    title: 'Cérémonie de contrôle',
    date: '2027-06-19',
    _private: false,
  })
  b = await update(b, 'save', { site: b.draft })
  b = await update(b, 'checkpoint', { name: 'Cérémonie' })
  const saved = b.versions[0].id
  const calendar = catalog.instruments.find((t) => t.id === 'calendar')
  const requestCalendar = {
    kind: 'instrument',
    resource: calendar.id,
    targetVersion: calendar.version,
    approved: true,
    settings: { weekStart: 'sunday' },
  }
  b = await update(b, 'instrument', { ...requestCalendar, operation: 'install', expectedPin: null })
  assert.equal(b.draft.style.program, 'calendrier')
  assert.equal(b.draft.library.instruments.filter((x) => x.id === 'calendar').length, 1)
  b = await update(b, 'instrument', {
    ...requestCalendar,
    operation: 'configure',
    expectedPin: calendar.version,
  })
  assert.equal(b.draft.library.instruments.filter((x) => x.id === 'calendar').length, 1)
  b = await update(b, 'publish')
  b = await update(b, 'revert', { version: saved })
  assert.equal(b.draft.style.program, 'timeline')
  assert.equal(b.published.style.program, 'calendrier')
  assert.equal(JSON.stringify(await get(a.id)), before)
  assert(!b.draft.pages.find((p) => p.id === 'carte'))
  assert(a.draft.pages.find((p) => p.id === 'carte'))
  console.log(
    'Territoires et Mariage natif : projets isolés, calendrier installé sans doublon, restauration sans altération de la publication.',
  )
  const exemplar = await request('universes?export=portfolio')
  const m = {
    ...exemplar,
    id: 'verification-portable',
    name: 'Essai déclaratif',
    author: 'Équipe de vérification',
    license: 'CC0-1.0',
    notice: 'CC0-1.0 · vérification uniquement.',
  }
  const checked = await request('universes', 'POST', { action: 'validate', manifest: exemplar })
  assert(checked.native && checked.ok)
  const badNative = { ...exemplar, author: 'Non conforme' }
  assert(!(await request('universes', 'POST', { action: 'validate', manifest: badNative })).ok)
  for (const patch of [
    { script: 'interdit' },
    { license: null },
    { version: 'v0' },
    { permissions: ['root'] },
    { relations: [{}] },
    { schemas: { unexpected: [] } },
  ])
    assert(!(await request('universes', 'POST', { action: 'validate', manifest: { ...m, ...patch } })).ok)
  await request('universes', 'POST', { action: 'register', manifest: m }, 201)
  await request('projects', 'POST', { action: 'from-universe', universes: [m.id], name: 'Interdit' }, 400)
  await request('universes', 'PUT', { action: 'install', id: m.id })
  const c = await newProject('Test mise à jour', [m.id])
  const pack = catalog.universes.find((u) => u.id === 'mariage')
  const v2 = {
    ...m,
    version: '1.1.0',
    pages: pack.pages,
    sections: pack.sections,
    instruments: pack.instruments,
    schemas: pack.schemas,
    relations: pack.relations,
    settings: pack.settings,
  }
  await request('universes', 'PUT', { action: 'update', manifest: v2 })
  assert.equal((await request('universes?export=' + m.id)).version, '1.1.0')
  assert.equal((await get(c.id)).draft.library.universes[0].version, '1.0.0')
  const fresh = await update(c, 'resource', { kind: 'universe', resource: m.id })
  assert.equal(fresh.draft.library.universes[0].version, '1.1.0')
  assert(fresh.draft.pages.some((p) => p.id === 'programmation'))
  await request('universes', 'PUT', { action: 'update', manifest: m }, 400)
  await request('universes', 'DELETE', { action: 'uninstall', id: m.id })
  assert(!(await request('universes')).installed[m.id])
  assert.equal((await get(c.id)).draft.library.universes[0].version, '1.1.0')
  console.log(
    'Paquet de contrôle non-UNION : validation, enregistrement, installation, création, export, mise à jour, désinstallation. Retours de version et contrats non valides refusés.',
  )
} finally {
  for (const id of ids) {
    const p = await get(id)
    const archived = await update(p, 'archive')
    await request('projects', 'DELETE', { id, revision: archived.revision })
  }
}
