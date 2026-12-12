// Contrat unique Site <-> fichier d'échange. Aucune fabrique métier ni donnée de projet dans ce module.
import { checkedSettings, disabled, blockInstruments, managedPages, viewInstruments } from './instruments.js'
export const langues = ['fr', 'nl', 'en']
export const views = ['liste', 'agenda', 'calendrier', 'cartes', 'timeline']
export const sections = {
  intent: 'Recherche par intention',
  dial: 'Cadran des saisons',
  'territory-grid': 'Lieux emblématiques',
  discovery: 'Découverte',
  'places-list': 'Liste des lieux',
  'programme-preview': 'Programmation',
  text: 'Texte',
  gallery: 'Mosaïque éditoriale',
  simulator: 'Simulateur économique',
  map: 'Carte interactive',
}
export const links = {
  place: 'places',
  owner: 'organizations',
  author: 'organizations',
  provider: 'organizations',
  producer: 'organizations',
  lead: 'organizations',
}
export function text(v, lang = 'fr') {
  if (v == null) return ''
  if (typeof v !== 'object') return String(v)
  return String(Array.isArray(v) ? v[langues.indexOf(lang)] || v[0] || '' : v[lang] || v.fr || '')
}
export function local(v, lang, value) {
  const obj =
    typeof v === 'string'
      ? { fr: v }
      : Array.isArray(v)
        ? Object.fromEntries(langues.map((l, i) => [l, v[i] || '']))
        : { ...v }
  obj[lang] = value
  return obj
}
export const title = (item, lang = 'fr') => text(item?.title || item?.name, lang)
export const description = (item, lang = 'fr') => text(item?.desc || item?.bio, lang)
export const imageId = /^(?:\d{10}|\d{13})-[a-f0-9]{12}$/
const localCover = /^cover-[a-z]{1,26}$/
export function mediaUrl(id) {
  return id
    ? imageId.test(id) || localCover.test(id)
      ? `/photos/${id}.webp`
      : id === 'motion'
        ? '/photos/motion.mp4'
        : /^https:\/\//i.test(id)
          ? id
          : ''
    : ''
}
export const fold = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export function entries(site) {
  return Object.entries(site.content).flatMap(([type, list]) =>
    Array.isArray(list) ? list.map((item) => ({ type, item })) : [],
  )
}
export function search(site, query, lang = 'fr') {
  const words = fold(query)
    .split(' ')
    .filter(
      (s) =>
        s.length > 1 &&
        !/^(de|des|le|les|la|un|une|du|par|au|aux|pour|avec|en|je|veux|cherche|faire|the|to|een|met|in|and|for)$/.test(
          s,
        ),
    )
  if (!words.length) return []
  const terms = {
    music: 'musique concert muziek',
    nature: 'nature marche promenade balade wandelen walk',
    family: 'famille enfants gezin family',
    workshops: 'atelier workshop creation',
    creators: 'artisans creation markt',
    meetings: 'rencontre meeting',
    culture: 'culture art cultuur',
    ete: 'ete summer zomer',
    hiver: 'hiver winter',
    printemps: 'printemps spring lente',
    automne: 'automne herfst fall autumn',
  }
  return entries(site).filter(({ item: i }) => {
    const p = site.content.places.find((x) => x.id === i.place)
    const line = fold(
      [
        title(i, lang),
        description(i, lang),
        title(p, lang),
        text(i.role, lang),
        text(i.type, lang),
        text(i.address, lang),
        i.category,
        i.cat,
        i.season,
        i.date,
        terms[i.cat],
        terms[i.season],
        terms[i.pub],
        ...(i.tags || []),
      ].join(' '),
    )
    return words.every((w) => line.includes(w))
  })
}
export function itinerary(site, season, audience, mood) {
  const filter = {
    nature: ['family', 'nature'],
    culture: ['meetings', 'culture', 'creators'],
    music: ['music'],
    atelier: ['workshops', 'creators'],
  }[mood]
  const e = site.content.events
    .filter(
      (i) =>
        (!season || season === i.season) &&
        (!audience || i.pub === 'all' || i.pub === audience) &&
        (!filter || filter.includes(i.cat)),
    )
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  const used = new Set()
  return e.slice(0, 3).flatMap((item) => {
    const p = site.content.places.find((x) => x.id === item.place)
    const arr = [{ type: 'events', item }]
    if (p && !used.has(p.id)) {
      arr.push({ type: 'places', item: p })
      used.add(p.id)
    }
    return arr
  })
}
function ensure(test, message) {
  if (!test) throw new Error(message)
}
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v)
function str(v, max = 300) {
  ensure(v === undefined || v === null || ['string', 'number'].includes(typeof v), 'Valeur textuelle attendue.')
  const s = String(v ?? '')
  ensure(s.length <= max, `Limite de ${max} caractères dépassée.`)
  return s
}
function id(v) {
  ensure(
    typeof v === 'string' &&
      /^[a-z0-9][a-z0-9:_-]{0,84}$/i.test(v) &&
      !Object.hasOwn(Object.prototype, v) &&
      v !== 'prototype',
    'Identifiant non valide.',
  )
  return v
}
function loc(v, lines = false) {
  if (!obj(v) && !Array.isArray(v)) return str(v, 6000)
  return Object.fromEntries(
    langues.map((l, i) => {
      const s = Array.isArray(v) ? v[i] : v[l]
      return [l, str(lines && Array.isArray(s) ? s.map((x) => str(x)).join('\n') : s, 6000)]
    }),
  )
}
function num(v, min, max, fallback) {
  if (v == null || v === '') return fallback
  const n = Number(v)
  ensure(Number.isFinite(n) && n >= min && n <= max, `Valeur attendue entre ${min} et ${max}.`)
  return n
}
function coord(v) {
  ensure(Array.isArray(v) && v.length === 2 && v.every((x) => Number.isFinite(x)), 'Coordonnées manquantes.')
  return [num(v[0], -90, 90, 0), num(v[1], -180, 180, 0)]
}
function arr(v, max = 512) {
  ensure(Array.isArray(v) && v.length <= max, 'Tableau manquant ou trop long.')
  return v
}
function media(v) {
  const s = str(v, 1800)
  if (!s || imageId.test(s) || localCover.test(s) || s === 'motion') return s
  let url
  try {
    url = new URL(s)
  } catch {}
  ensure(
    url && url.protocol === 'https:' && !url.username && !url.password,
    'Utilisez une URL HTTPS directe pour le média.',
  )
  return url.href
}
function unique(list) {
  ensure(new Set(list.map((i) => i.id)).size === list.length, 'Identifiants en double.')
  return list
}
function day(s) {
  if (!s) return ''
  ensure(
    /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s,
    'Date invalide.',
  )
  return s
}
function field(key, v) {
  // Les deux projets historiques du modèle territorial sont datés à l'année, sans jour inventé.
  if ((key === 'start' || key === 'end') && /^\d{4}$/.test(str(v))) return str(v)
  if (['date', 'start', 'end'].includes(key)) return day(str(v))
  if (['img', 'url'].includes(key)) return media(v)
  if (['available', 'verified', 'demo'].includes(key)) return v === true
  if (key === 'lat') return num(v, -90, 90, null)
  if (key === 'lng') return num(v, -180, 180, null)
  if (['tags', 'links'].includes(key)) return arr(v, 40).map((t) => str(t, 600))
  if (
    [
      'place',
      'cat',
      'season',
      'time',
      'pub',
      'provider',
      'producer',
      'lead',
      'author',
      'owner',
      'category',
    ].includes(key)
  )
    return str(v)
  return loc(v)
}
// Pins are descriptive only. No imported pin grants a permission or loads a plugin.
function library(raw) {
  function ref(v) {
    ensure(
      typeof v.version === 'string' && /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v.version),
      'Version de ressource invalide.',
    )
    return { id: id(v.id), version: v.version }
  }
  return {
    instruments: unique(
      arr(raw?.instruments || [], 60).map((v) => ({
        ...ref(v),
        ...(v.settings ? { settings: checkedSettings(v.id, v.settings) } : {}),
      })),
    ),
    disabled: [...new Set(arr(raw?.disabled || [], 60).map(id))],
    universes: unique(
      arr(raw?.universes || [], 20).map((v) => ({
        ...ref(v),
        name: str(v.name, 80),
        author: str(v.author, 120),
        license: str(v.license, 40),
        notice: str(v.notice, 12000),
      })),
    ),
  }
}
/** @returns {Record<string, any>} Objet Site avec collections dynamiques pilotées par le schéma du CORE. */
export function cleanSite(raw, schemas) {
  ensure(
    obj(raw) &&
      obj(raw.content) &&
      obj(raw.hero) &&
      typeof raw.content.name === 'string' &&
      raw.content.name.trim(),
    'Le projet doit avoir un nom.',
  )
  const h = raw.hero,
    c = raw.content,
    s = raw.style || {}
  const content = {
    name: str(c.name, 140),
    signature: str(c.signature),
    description: loc(c.description),
    logo: c.logo === 'montnoir' ? 'landscape' : str(c.logo),
    seo: {
      title: str(c.seo?.title),
      description: str(c.seo?.description, 600),
      keywords: str(c.seo?.keywords, 500),
    },
  }
  for (const [k, def] of Object.entries(schemas)) {
    content[k] = unique(
      arr(c[k]).map((x) => {
        ensure(obj(x), 'Fiche non valide.')
        const y = { id: id(x.id) }
        for (const flag of ['_private', 'private', 'archived'])
          ensure(x[flag] == null || typeof x[flag] === 'boolean', 'Indicateur de confidentialité invalide.')
        for (const key of new Set([...def.fields, 'img', 'verified', 'demo']))
          if (x[key] != null) y[key] = field(key, x[key])
        ensure(text(y[def.titleKey]).trim(), 'Libellé obligatoire : ' + def.label[0])
        if (x.archived === true) y.archived = true
        if (x._private === true || x.private === true) y._private = true
        return y
      }),
    )
  }
  const pages = unique(
    arr(raw.pages, 45).map((p) => ({
      id: id(p.id),
      slug: str(p.slug),
      name: loc(p.name),
      visible: p.visible !== false,
      body: loc(p.body),
      children: arr(p.children || [], 80).map((x) => ({
        id: id(x.id),
        ref: x.ref ? id(x.ref) : '',
        label: loc(x.label),
      })),
    })),
  )
  ensure(
    pages.every(
      (p) => !p.id.startsWith('collection:') || Object.hasOwn(schemas, p.id.slice('collection:'.length)),
    ),
    'La page de collection doit cibler une collection du CORE.',
  )
  unique(Object.keys(schemas).flatMap((k) => content[k]))
  ensure(
    pages.some((p) => p.id === 'accueil' && p.visible),
    'La page d’accueil doit rester visible.',
  )
  const blocks = unique(
    arr(raw.sections, 75).map((b) => {
      ensure(!['header', 'footer', 'hero', 'site', 'page'].includes(b.id), 'Identifiant de section réservé.')
      ensure(Object.hasOwn(sections, b.kind), 'Type de section inconnu.')
      const page = b.page || 'accueil'
      ensure(
        pages.some((p) => p.id === page),
        'Page de section introuvable.',
      )
      return {
        id: id(b.id),
        kind: b.kind,
        page,
        name: str(b.name, 200),
        heading: loc(b.heading),
        body: loc(b.body),
        visible: b.visible !== false,
        limit: num(b.limit, 1, 50, 5),
        compact: b.compact === true,
      }
    }),
  )
  const hero = {
    kickerA: loc(h.kickerA),
    kickerB: loc(h.kickerB),
    titleLines: loc(h.titleLines, true),
    ctaPrimary: loc(h.ctaPrimary),
    ctaSecondary: loc(h.ctaSecondary),
    primary: str(h.primary),
    secondary: str(h.secondary),
    videoUrl: media(h.videoUrl),
    mode: h.mode === 'video' ? 'video' : 'photo',
    frames: arr(h.frames || [], 12)
      .map((f) => ({ id: media(f.id), caption: str(f.caption, 450), season: str(f.season) }))
      .filter((f) => !!f.id),
    visible: h.visible !== false,
  }
  const routes = arr(raw.routes || [], 60).map((r) => {
    const coords = arr(r.coords, 1500).map(coord)
    ensure(coords.length >= 2, 'Le parcours nécessite au moins deux points.')
    return {
      id: id(r.id),
      name: loc(r.name),
      coords,
      km: str(r.km),
      note: str(r.note, 450),
      difficulty: str(r.difficulty),
    }
  })
  const modules = Object.fromEntries(
    Object.entries(raw.modules || {})
      .filter(([key]) =>
        /^(seasonDial|intentSearch|discoveryEngine|map|programme|stays|commStudio|economicSimulator|spaces|systemHealth)$/.test(
          key,
        ),
      )
      .map(([k, v]) => [k, !!v]),
  )
  return {
    content,
    pages,
    sections: blocks,
    hero,
    modules,
    library: library(raw.library),
    routes,
    territory: {
      center: coord(raw.territory?.center || [46.5, 2.5]),
      zoom: num(raw.territory?.zoom, 1, 19, 12),
      country: str(raw.territory?.country),
      region: str(raw.territory?.region),
    },
    style: {
      height: num(s.height, 52, 95, 70),
      shade: num(s.shade, 0, 80, 24),
      scale: num(s.scale, 70, 135, 100),
      position: num(s.position, 0, 100, 50),
      center: !!s.center,
      autoplay: !!s.autoplay,
      tone: s.tone === 'dark' ? 'dark' : 'light',
      program: views.includes(s.program) ? s.program : 'liste',
      nav: raw.style?.nav !== false,
      footer: raw.style?.footer !== false,
    },
    privateNotes: str(raw.privateNotes, 5000),
    activePageId: 'accueil',
  }
}
export function publicSite(raw, schemas) {
  const clean = cleanSite(raw, schemas)
  delete clean.privateNotes
  for (const k of Object.keys(schemas))
    clean.content[k] = clean.content[k]
      .filter(
        (i) =>
          !i._private &&
          !i.archived &&
          !['private', 'archived', 'draft', 'prive', 'brouillon', 'archive'].includes(fold(text(i.status))),
      )
      .map((i) => {
        delete i.contact
        delete i.links
        delete i._private
        delete i.archived
        return i
      })
  for (const { item } of entries(clean))
    for (const [key, type] of Object.entries(links))
      if (item[key] && !clean.content[type].some((x) => x.id === item[key])) delete item[key]
  clean.pages = clean.pages
    .filter((p) => p.visible && !disabled(clean, managedPages[p.id]))
    .map((p) => ({
      ...p,
      children: p.children.filter((k) => k.ref && entries(clean).some((e) => e.item.id === k.ref)),
    }))
  clean.sections = clean.sections.filter(
    (b) => b.visible && !disabled(clean, blockInstruments[b.kind]) && clean.pages.some((p) => p.id === b.page),
  )
  if (disabled(clean, viewInstruments[clean.style.program])) clean.style.program = 'liste'
  if (!clean.hero.visible)
    clean.hero = {
      kickerA: '',
      kickerB: '',
      titleLines: '',
      ctaPrimary: '',
      ctaSecondary: '',
      primary: '',
      secondary: '',
      videoUrl: '',
      mode: 'photo',
      frames: [],
      visible: false,
    }
  if (clean.hero.mode !== 'video') clean.hero.videoUrl = ''
  return clean
}
export function structure(original, starter, name, schemas) {
  const clean = cleanSite(starter, schemas)
  clean.content.name = name
  clean.content.description = ''
  clean.content.signature = ''
  clean.content.seo = { title: '', description: '', keywords: '' }
  clean.hero.frames = []
  clean.hero.kickerA = ''
  clean.hero.kickerB = ''
  clean.hero.titleLines = ''
  clean.style = structuredClone(original.style)
  clean.pages = original.pages.map((p, i) => ({
    ...p,
    name: ['accueil', 'territoire', 'carte', 'sejours', 'programmation'].includes(p.id)
      ? clean.pages.find((t) => t.id === p.id)?.name || p.id
      : `Page ${i + 1}`,
    body: '',
    children: [],
  }))
  clean.sections = original.sections.map((b) => ({ ...b, name: sections[b.kind], heading: '', body: '' }))
  return cleanSite(clean, schemas)
}
export function fromBundle(value, schemas) {
  ensure(
    value?.format === 'aime-studio-import/v1' && ['config-collections', 'bundle-studio'].includes(value.kind),
    'Format attendu : aime-studio-import/v1 (config ou bundle).',
  )
  const cfg = value.config
  const input = value.collections
  ensure(
    obj(cfg?.site) &&
      obj(cfg.hero) &&
      obj(input) &&
      Object.keys(input).length === Object.keys(schemas).length &&
      Object.keys(input).every((k) => Object.hasOwn(schemas, k) && Array.isArray(input[k])),
    'Les onze collections connues sont obligatoires.',
  )
  const pages = arr(cfg.nav, 55)
    .filter((p) => !['studio', 'aime', 'admin', 'health', 'projets'].includes(p.id))
    .map((p) => ({ ...p, name: p.label, slug: p.id === 'accueil' ? '' : p.id }))
  const site = {
    content: {
      ...input,
      name: cfg.site.name,
      description: cfg.site.tagline,
      signature: cfg.site.signature,
      logo: cfg.site.logo,
      seo: cfg.site.seo,
    },
    hero: cfg.hero,
    style: cfg.design,
    library: cfg.library,
    modules: cfg.modules,
    routes: cfg.routes,
    territory: cfg.territory,
    pages,
    sections: arr(cfg.homeSections).map((s) => ({ ...s, kind: s.type, name: s.label, body: s.content })),
  }
  return cleanSite(site, schemas)
}
export function bundle(site, origin, version, schemas, full = false) {
  const clean = publicSite(site, schemas)
  const c = clean.content
  const collections = Object.fromEntries(Object.keys(schemas).map((k) => [k, c[k]]))
  const config = {
    site: { name: c.name, signature: c.signature, tagline: c.description, logo: c.logo, seo: c.seo },
    design: clean.style,
    library: clean.library,
    hero: {
      ...clean.hero,
      titleLines: Object.fromEntries(langues.map((l) => [l, text(clean.hero.titleLines, l).split('\n')])),
    },
    nav: clean.pages.map(({ id, name, children, visible, body }) => ({
      id,
      label: name,
      visible,
      children,
      body,
    })),
    homeSections: clean.sections.map(({ name, kind, body, ...s }) => ({
      ...s,
      type: kind,
      label: name,
      content: body,
    })),
    modules: clean.modules,
    routes: clean.routes,
    territory: clean.territory,
  }
  return {
    format: 'aime-studio-import/v1',
    kind: full ? 'bundle-studio' : 'config-collections',
    project: { name: c.name, origin, version },
    exportedAt: new Date().toISOString(),
    config,
    collections,
    ...(full
      ? {
          schemas,
          designTokens: {
            system: 'aime-system',
            theme: clean.style.tone === 'dark' ? 'obsidienne' : 'minimal',
            radius: 8,
          },
          dependencies: { maps: 'Online tiles, offline geometry', media: 'Reference URLs' },
        }
      : {}),
  }
}
export function releaseOf(site, edition, schemas) {
  return { published: publicSite(site, schemas), edition: edition + 1 }
}
export const economic = (visitors, spend, rate, price) => {
  const day = visitors * spend,
    nights = Math.round(((visitors * rate) / 100) * 1.6),
    sleep = nights * price
  return { day, nights, sleep, total: day + sleep }
}
