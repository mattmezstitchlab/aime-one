// « Essayer + » is just a branch of the current Site. Use the existing installers and manifest checks.
import { cleanSite, publicSite } from './model.js'
import { pinOf, configurePin, supports } from './instruments.js'
import { applyResource, installUniverse, universes } from './universes.js'

export const families = {
  instrument: 'Instruments',
  application: 'Applications complémentaires',
  template: 'Templates',
  design: 'Design Systems',
  representation: 'Représentations',
  automation: 'Automatisations',
  universe: 'Univers',
  package: 'Packages métier',
  avatar: 'Avatars',
  profile: 'Profils',
  scenario: 'Scénarios',
}
// A presentation of the existing resource, not a second record or a source of rights.
export function resourceContract(r, catalog) {
  const pack = r.kind === 'universe',
    model = r.kind === 'template'
  const schemaKeys = pack
    ? Object.keys(r.schemas)
    : model
      ? Object.keys(catalog.schemas)
      : [...new Set([...(r.schemas || []), ...(r.bindings || []).map((b) => b.id)])]
  const permissions = r.permissions || (model ? ['draft:compose', 'collections:read'] : ['draft:compose'])
  const compatibility =
    r.compatibility || r.dependencies?.find((d) => d.id === 'aime-core')?.version || '^1.0.0'
  const dependencies = r.dependencies || [{ id: 'aime-core', version: compatibility }]
  const pins = pack ? r.instruments : model ? r.site.library?.instruments : []
  return {
    id: r.id,
    kind: r.kind,
    category: r.category || r.kind,
    name: r.name,
    description: r.description,
    visibility: r.external ? 'private' : 'public',
    version: r.version,
    author: r.author,
    license: r.license,
    contract: r.contract || r.format || `aime.${r.kind}/${r.version.split('.')[0]}`,
    compatibility,
    dependencies: [...dependencies, ...(pins || [])],
    permissions,
    data: r.bindings
      ? r.bindings.map((b) => ({ id: b.id, fields: b.fields, required: b.required }))
      : schemaKeys.map((id) => ({ id, required: false })),
    schemas: Object.fromEntries(
      schemaKeys.map((id) => [id, pack ? r.schemas[id] : catalog.schemas[id]?.fields || []]),
    ),
    parameters: r.parameters || r.settings || (r.tone ? { tone: r.tone } : {}),
    tests: r.tests || [],
    demonstration: r.demonstration || {
      hint: 'Explorez les pages et les contenus du démonstrateur. Essayez la ressource sur une copie avant de valider.',
    },
    procedures: r.procedures || {
      install: pack
        ? 'Installer le manifeste validé ou appliquer ses références à un essai.'
        : model
          ? 'Reprendre la structure et la mise en page sans remplacer les fiches du projet.'
          : 'Appliquer la palette sur le brouillon.',
      update: 'Choisir une version compatible, comparer puis confirmer explicitement.',
      uninstall: pack
        ? 'Retirer de la bibliothèque sans supprimer les projets.'
        : 'Restaurer la version du projet précédant la modification.',
    },
  }
}
export function resolveTrial(ref, cat, manager) {
  const pool = {
    instrument: cat.instruments,
    design: cat.designs,
    template: cat.models,
    universe: universes(cat, manager),
  }
  const item = ref && Object.hasOwn(pool, ref.kind) && pool[ref.kind].find((r) => r.id === ref.id)
  if (
    !item ||
    item.version !== ref.version ||
    item.ready === false ||
    !supports(cat.version, item.compatibility || '^1.0.0')
  )
    throw Error('Ressource indisponible ou version incompatible. Rouvrez sa fiche.')
  return item
}
export function appendTrial(site, ref, cat, manager) {
  const item = resolveTrial(ref, cat, manager)
  const steps = site.trialSteps || []
  if (steps.length >= 24) throw Error('Limite de 24 ressources par essai.')
  let next = cleanSite(site, cat.schemas)
  if (ref.kind === 'template') {
    // Use layout only. Do not introduce another project's records, media, contact or private fields.
    const model = item.site
    if (item.universe && cat.universes.some((u) => u.id === item.universe)) {
      next = applyResource(next, 'universe', item.universe, cat, installUniverse(manager, item.universe, cat))
    }
    for (const p of model.pages)
      if (!next.pages.some((x) => x.id === p.id))
        next.pages.push({ ...structuredClone(p), body: '', children: [] })
    const retained = [...next.sections]
    next.sections = model.sections
      .map((b) => {
        const i = retained.findIndex((x) => x.kind === b.kind && x.page === b.page)
        return i >= 0 ? retained.splice(i, 1)[0] : { ...b, id: crypto.randomUUID(), body: '', heading: '' }
      })
      .concat(retained)
    next.style = { ...model.style }
  } else {
    const reg = ref.kind === 'universe' ? installUniverse(manager, ref.id, cat) : manager
    next = applyResource(next, ref.kind, ref.id, cat, reg)
    if (ref.kind === 'instrument') {
      if (item.id === 'causality' && !next.pages.some((p) => p.id === 'programmation'))
        next.pages.push({ id: 'programmation', name: 'Programme', visible: true, children: [] })
      if (item.id === 'collections' && !next.pages.some((p) => p.id === 'collection:events'))
        next.pages.push({ id: 'collection:events', name: 'Événements', visible: true, children: [] })
      if (item.view || item.page) {
        const p = next.pages.find((p) => p.id === (item.view ? 'programmation' : item.page))
        if (p) p.visible = true
      }
      if (item.block) {
        const b = next.sections.find((b) => b.kind === item.block)
        if (b) b.visible = true
      }
      const params = ref.settings || pinOf(next, item.id)?.settings || {}
      configurePin(next, item, params)
    }
  }
  return {
    ...cleanSite(next, cat.schemas),
    trialSteps: [...steps, { kind: ref.kind, id: ref.id, version: ref.version }],
  }
}
export function trialRecipe(site) {
  return (site.trialSteps || []).map((step) => ({
    ...step,
    ...(step.kind === 'instrument' ? { settings: pinOf(site, step.id)?.settings || {} } : {}),
  }))
}
export function restage(base, steps, cat, reg) {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 24)
    throw Error('Sélection de ressources invalide.')
  return steps.reduce((s, r) => appendTrial(s, r, cat, reg), cleanSite(base, cat.schemas))
}
export function checkedTrial(base, request, cat, reg) {
  if (request.approved !== true) throw Error('La validation explicite est obligatoire.')
  const expected = restage(base, request.steps, cat, reg)
  const site = cleanSite(request.site, cat.schemas)
  if (JSON.stringify(site.library) !== JSON.stringify(expected.library))
    throw Error('Les références ne correspondent plus aux versions autorisées. Recommencez l’essai.')
  publicSite(site, cat.schemas)
  return site
}
