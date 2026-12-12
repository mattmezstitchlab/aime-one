// Native, declarative instrument drivers. Data from the approved catalogue can never supply a function.
export const instrumentTypes = {
  feature: 'Fonctionnalité',
  representation: 'Représentation',
  component: 'Composant',
  workshop: 'Atelier',
  extension: 'Extension applicative',
}
export const states = {
  available: 'Disponible',
  installed: 'Installé',
  update: 'Mise à jour disponible',
  incompatible: 'Incompatible',
  development: 'En développement',
}
const drivers = {
  playlist: {
    type: 'workshop',
    group: 'application',
    reads: [],
    demo: 'vows',
    hint: 'Proposez un titre, arbitrez les demandes et préparez le conducteur dans la simulation multi-acteurs.',
  },
  calendar: {
    type: 'representation',
    group: 'representation',
    reads: ['events', 'places'],
    required: { events: ['title', 'date'] },
    demo: 'vows',
    hint: 'Changez de mois ou ouvrez une date pour consulter sa fiche.',
  },
  timeline: {
    type: 'representation',
    group: 'representation',
    reads: ['events', 'places'],
    required: { events: ['title', 'date'] },
    demo: 'vows',
    hint: 'Ouvrez une étape pour retrouver sa fiche source.',
  },
  agenda: {
    type: 'representation',
    group: 'representation',
    reads: ['events', 'places'],
    required: { events: ['title', 'date'] },
    hint: 'Explorez les événements regroupés par mois.',
  },
  cartography: {
    type: 'representation',
    group: 'representation',
    reads: ['places', 'events'],
    required: { places: ['name', 'lat', 'lng'] },
    hint: 'Sélectionnez un repère ou un tracé de démonstration.',
  },
  communication: {
    type: 'workshop',
    group: 'application',
    reads: 'all',
    required: { events: ['title'], media: ['title'] },
    demo: 'vows',
    hint: 'Changez la fiche et le format pour recomposer l’affiche.',
  },
  simulator: {
    type: 'workshop',
    group: 'application',
    reads: [],
    hint: 'Modifiez une hypothèse et observez les résultats. Ce calcul ne lit aucune donnée financière.',
  },
  search: { type: 'feature', reads: 'all', hint: 'Tapez une intention ou essayez un mot suggéré.' },
  discovery: {
    type: 'feature',
    group: 'automation',
    reads: ['places', 'events'],
    required: { places: ['name'], events: ['title', 'place'] },
    hint: 'Choisissez vos critères puis composez un parcours.',
  },
  dial: {
    type: 'component',
    reads: ['events', 'places'],
    required: { events: ['title', 'season'] },
    hint: 'Choisissez une saison pour afficher les événements associés.',
  },
  gallery: {
    type: 'component',
    group: 'representation',
    reads: 'all',
    required: { media: ['title'] },
    demo: 'form',
    hint: 'Ouvrez une image pour consulter sa fiche.',
  },
  mosaic: {
    type: 'representation',
    group: 'representation',
    reads: ['places', 'events'],
    required: { places: ['name'] },
    hint: 'Explorez les fiches liées aux lieux.',
  },
  multilingual: {
    type: 'feature',
    reads: [],
    hint: 'Changez la langue dans la barre de navigation de l’aperçu.',
  },
  accessibility: {
    type: 'feature',
    reads: [],
    hint: 'Ouvrez les options d’accessibilité dans la barre de navigation.',
  },
  documents: {
    type: 'feature',
    required: { documents: ['title'] },
    reads: ['documents', 'organizations'],
    hint: 'Ouvrez une fiche pour consulter les informations du document.',
  },
  collections: {
    type: 'feature',
    reads: 'all',
    hint: 'Changez de collection et consultez les fiches de démonstration.',
  },
  causality: {
    type: 'feature',
    group: 'automation',
    reads: 'all',
    demo: 'vows',
    hint: 'Renommez la fiche. Les vues utilisent la même source.',
  },
  admin: {
    type: 'feature',
    reads: [],
    hint: 'Consultez les scénarios disponibles, sans lancer de test ni obtenir d’accès supplémentaire.',
  },
  form: {
    type: 'extension',
    group: 'application',
    reads: [],
    hint: 'Exemple de validation locale uniquement. La collecte n’est pas connectée.',
  },
}
const defaults = {
  playlist: {
    quota: {
      label: 'Suggestions par invité',
      choices: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)])),
      initial: '3',
    },
    validation: {
      label: 'Circuit de validation',
      choices: { owner: 'Propriétaire', organizer: 'Organisateur', auto: 'Automatique' },
      initial: 'owner',
    },
  },
  calendar: {
    weekStart: {
      label: 'Premier jour de la semaine',
      choices: { monday: 'Lundi', sunday: 'Dimanche' },
      initial: 'monday',
    },
    initialMonth: {
      label: 'Mois à l’ouverture',
      choices: { first: 'Premier événement', today: 'Mois en cours' },
      initial: 'first',
    },
  },
  cartography: {
    base: {
      label: 'Fond de carte initial',
      choices: { plan: 'Plan', satellite: 'Satellite', light: 'Clair', dark: 'Sombre' },
      initial: 'plan',
    },
  },
  communication: {
    format: {
      label: 'Format initial',
      choices: {
        poster: 'Affiche',
        square: 'Carré',
        story: 'Story',
        banner: 'Bannière',
        flyer: 'Flyer',
        press: 'Communiqué',
      },
      initial: 'poster',
    },
  },
  multilingual: {
    language: {
      label: 'Langue du site à l’ouverture',
      choices: { fr: 'Français', en: 'Anglais', nl: 'Néerlandais' },
      initial: 'fr',
    },
  },
  accessibility: {
    contrast: {
      label: 'Contraste initial',
      choices: { standard: 'Standard', enhanced: 'Renforcé' },
      initial: 'standard',
    },
  },
}
const blockLimit = {
  limit: { label: 'Fiches à afficher', choices: { 3: '3', 5: '5', 8: '8', 12: '12' }, initial: '5' },
}
const spacing = {
  spacing: {
    label: 'Espacement du bloc',
    choices: { normal: 'Normal', compact: 'Compact' },
    initial: 'normal',
  },
}
export function settingsSchema(id) {
  if (['gallery', 'mosaic', 'agenda'].includes(id)) return blockLimit
  if (['discovery', 'dial', 'search', 'simulator'].includes(id)) return spacing
  return Object.hasOwn(defaults, id) ? defaults[id] : {}
}
export function checkedSettings(id, raw = {}) {
  const spec = settingsSchema(id)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('Paramètres non valides.')
  for (const [k, v] of Object.entries(raw)) {
    if (!Object.hasOwn(spec, k) || typeof v !== 'string' || !Object.hasOwn(spec[k].choices, v))
      throw Error('Paramètre refusé : ' + k)
  }
  return { ...raw }
}
export const pinOf = (site, id) => site?.library?.instruments?.find((p) => p.id === id)
export const setting = (site, id, key) => pinOf(site, id)?.settings?.[key]
export const disabled = (site, id) => !!site?.library?.disabled?.includes(id)
export const blockInstruments = {
  'territory-grid': 'mosaic',
  gallery: 'gallery',
  intent: 'search',
  dial: 'dial',
  discovery: 'discovery',
  simulator: 'simulator',
  map: 'cartography',
  'programme-preview': 'agenda',
}
export const viewInstruments = { calendrier: 'calendar', timeline: 'timeline', agenda: 'agenda' }
export const managedPages = { carte: 'cartography', 'collection:documents': 'documents' }

// The historic 1.0 snapshots keep their pins. Only an explicit migration opts them in to 1.1.
export function describeInstrument(tool, cat) {
  const driver = drivers[tool.id]
  if (!driver) throw Error('Pilote natif inconnu : ' + tool.id)
  const version = tool.id === 'calendar' ? '1.1.0' : tool.version
  const datasets = driver.reads === 'all' ? Object.keys(cat.schemas) : driver.reads
  const bindings = datasets.map((id) => ({
    id,
    label: cat.schemas[id].label[0],
    required: !!driver.required?.[id],
    fields: driver.required?.[id] || [cat.schemas[id].titleKey],
  }))
  const permissions = ['draft:compose', ...datasets.map((id) => 'read:visible:' + id)]
  if (tool.id === 'playlist') permissions.push('simulation:local')
  if (tool.id === 'cartography') permissions.push('network:tiles')
  if (tool.id === 'communication') permissions.push('media:render')
  const channel = tool.id === 'admin' ? 'system' : tool.ready ? 'native' : 'development'
  const state = channel === 'system' ? 'incompatible' : channel === 'development' ? 'development' : 'available'
  const operation = tool.view
    ? 'Le programme utilisera cette vue à l’ouverture.'
    : tool.page
      ? 'Une page liée est ajoutée si elle manque.'
      : tool.block
        ? 'La section est reliée au contenu existant.'
        : 'La capacité est référencée dans le brouillon.'
  return {
    ...tool,
    version,
    channel,
    state,
    category: tool.category || driver.group || 'instrument',
    instrumentType: driver.type,
    demonstration: {
      source: driver.demo || 'ridge',
      hint: driver.hint,
      path: `/?instrument=${encodeURIComponent(tool.id)}&demo=1`,
    },
    bindings,
    permissions: tool.ready ? permissions : [],
    parameters: settingsSchema(tool.id),
    dependencies: [
      { id: 'aime-core', version: tool.compatibility },
      ...tool.requires.map((id) => ({ id, version: '^' + cat.instruments.find((t) => t.id === id).version })),
    ],
    conditions:
      'Usage de démonstration dans AIME ONE. Aucun droit commercial ni accès à un autre espace n’est accordé.',
    procedures: tool.ready
      ? {
          install: 'Vérifiez le projet et les permissions puis confirmez. ' + operation,
          update:
            'Mise à jour explicite avec sauvegarde de la version précédente. ' +
            (tool.id === 'calendar'
              ? 'La version 1.1 permet de choisir le premier jour et le mois initial.'
              : 'Les réglages compatibles sont conservés.'),
          uninstall:
            'Retrait du projet sans effacer les fiches. Les représentations correspondantes sont masquées, le socle commun reste accessible. Restauration depuis Versions et partage.',
        }
      : {
          install: channel === 'system' ? 'Réservé au système.' : 'Installation non ouverte.',
          update: 'Aucune mise à jour installable.',
          uninstall: 'Aucune installation à retirer.',
        },
  }
}
function order(a, b) {
  const valid = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/
  if (typeof a !== 'string' || typeof b !== 'string' || !valid.test(a) || !valid.test(b)) return NaN
  const x = a.split('.').map(Number),
    y = b.split('.').map(Number)
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}
export function supports(version, range) {
  if (typeof range !== 'string' || typeof version !== 'string') return false
  const base = range.replace(/^\^/, '')
  const d = order(version, base)
  if (!Number.isFinite(d)) return false
  return version === range || (range.startsWith('^') && base.split('.')[0] === version.split('.')[0] && d >= 0)
}
export function resourceState(r, library, engine = '1.0.0') {
  if (r.state === 'development' || r.state === 'incompatible') return r.state
  if (r.ready === false || (r.compatibility && !supports(engine, r.compatibility))) return 'incompatible'
  if (r.kind === 'universe') {
    const version = library?.universes?.find((p) => p.id === r.id)?.version
    if (version && order(r.version, version) > 0) return 'update'
    return r.installed ? 'installed' : 'available'
  }
  if (r.kind !== 'instrument') return 'available'
  const current = library?.instruments?.find((p) => p.id === r.id)
  if (!current) return 'available'
  const diff = order(r.version, current.version)
  if (!Number.isFinite(diff) || diff < 0) return 'incompatible'
  return diff === 0 ? 'installed' : 'update'
}
export function dependents(cat, library, id) {
  return cat.instruments
    .filter((t) => t.requires.includes(id) && library?.instruments?.some((i) => i.id === t.id))
    .map((t) => t.name)
}
export function resolveDependencies(cat, id, seen = []) {
  const tool = cat.instruments.find((t) => t.id === id)
  if (!tool?.ready || seen.includes(id)) throw Error('Instrument indisponible ou dépendance circulaire.')
  for (const dep of tool.dependencies || []) {
    const version = dep.id === 'aime-core' ? cat.version : cat.instruments.find((i) => i.id === dep.id)?.version
    if (!supports(version, dep.version)) throw Error('Version incompatible : ' + dep.id)
  }
  for (const bind of tool.bindings || [])
    if (bind.required && !bind.fields.every((k) => cat.schemas[bind.id]?.fields.includes(k)))
      throw Error('Schéma incompatible : ' + bind.id)
  return [...new Set([...tool.requires.flatMap((n) => resolveDependencies(cat, n, [...seen, id])), tool])]
}
export function configurePin(site, tool, params) {
  const pin = pinOf(site, tool.id)
  if (!pin) throw Error('Instrument absent de ce projet.')
  pin.settings = { ...pin.settings, ...checkedSettings(tool.id, params) }
  const b = tool.block && site.sections.find((x) => x.kind === tool.block)
  if (b && params?.limit) b.limit = Number(params.limit)
  if (b && params?.spacing) b.compact = params.spacing === 'compact'
  return site
}
export function detachInstrument(site, id, cat) {
  const tool = cat.instruments.find((t) => t.id === id)
  if (!tool?.ready || !pinOf(site, id)) throw Error('Aucune installation à retirer.')
  const blockers = dependents(cat, site.library, id)
  if (blockers.length) throw Error('Retirez d’abord les instruments dépendants : ' + blockers.join(', '))
  const next = structuredClone(site)
  next.library.instruments = next.library.instruments.filter((p) => p.id !== id)
  next.library.disabled = [...new Set([...(next.library.disabled || []), id])]
  if (tool.module && !cat.instruments.some((t) => t.module === tool.module && pinOf(next, t.id)))
    next.modules[tool.module] = false
  if (tool.view === next.style.program) next.style.program = 'liste'
  // No page, section, record, relation or file is destroyed. Projection suppresses disabled outlets.
  return next
}
