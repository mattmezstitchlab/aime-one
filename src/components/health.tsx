import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import type { ReactNode } from 'react'
import L from 'leaflet'
import { createNativeStore } from '../../lib/native.js'
import {
  createProjectFromUniverse,
  changeInstrument,
  emptyManager,
  exportUniverse,
  installInstrument,
  installUniverse,
  neutralSite,
  registerUniverse,
  restoreVersion,
  saveVersion,
  uninstallUniverse,
  updateUniverse,
  validateUniverse,
} from '../../lib/universes.js'
import {
  bundle,
  cleanSite,
  entries,
  fromBundle,
  publicSite,
  releaseOf,
  search,
  structure,
  views,
} from '../../lib/model.js'
import {
  autonomous,
  api,
  bindProject,
  modelProject,
  notifyError,
  uid,
  type Catalog,
  type Item,
  type Site,
} from '../studio'
import { bases, validCoordinate, layer, marker } from '../viewer/Geo'
import { ProgramView, type Reader } from '../viewer/Features'
import { Visitor } from '../viewer/Visitor'
import { standalone } from '../export'
import { createSimulation, transition, visibleMusic, actorOf } from '../../lib/simulation.js'
export type Result = { id: string; status: 'ok' | 'error' | 'offline'; detail: string; ms: number }
const assert = (truth: any, msg: string) => {
  if (!truth) throw Error(msg)
}
function mount(tree: ReactNode) {
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-5000px;top:0;width:1100px;visibility:hidden'
  host.setAttribute('inert', '')
  document.body.append(host)
  const root = createRoot(host)
  flushSync(() => root.render(tree))
  return {
    host,
    remove: () => {
      root.unmount()
      host.remove()
    },
  }
}
async function reopen(html: string, site: Site) {
  return new Promise<void>((resolve, reject) => {
    const el = document.createElement('iframe')
    el.setAttribute('sandbox', 'allow-scripts')
    el.hidden = true
    el.title = 'Test autonome'
    const finish = () => {
      window.removeEventListener('message', event)
      clearTimeout(timeout)
      el.remove()
    }
    const event = (e: MessageEvent) => {
      if (e.source !== el.contentWindow || e.data?.type !== 'aime-offline-boot') return
      finish()
      const d = e.data
      if (
        e.origin !== 'null' ||
        d.active !== 'accueil' ||
        d.identity !== site.content.name ||
        !d.heading ||
        d.places !== site.content.places.length ||
        d.events !== site.content.events.length
      )
        reject(Error('Relecture divergente'))
      else resolve()
    }
    const timeout = setTimeout(() => {
      finish()
      reject(Error('Le lecteur embarqué ne répond pas.'))
    }, 14000)
    window.addEventListener('message', event)
    el.srcdoc = html
    document.body.append(el)
  })
}
function afterReload(id: string, nonce: string) {
  return new Promise<void>((resolve, reject) => {
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.title = 'Relecture serveur'
    let loaded = false
    function finish(error?: string) {
      clearTimeout(timeout)
      window.removeEventListener('message', event)
      frame.remove()
      if (error) reject(new Error(error))
      else resolve()
    }
    function event(e: MessageEvent) {
      if (
        e.source !== frame.contentWindow ||
        e.origin !== location.origin ||
        e.data?.id !== id ||
        e.data?.type !== 'aime-reload-probe'
      )
        return
      if (e.data.nonce !== nonce) {
        finish('Sonde serveur absente.')
        return
      }
      if (loaded) {
        finish(e.data.mode === 'reload' ? undefined : 'Rechargement non constaté.')
        return
      }
      loaded = true
      frame.contentWindow?.location.reload()
    }
    const timeout = setTimeout(() => finish('Rechargement sans réponse.'), 14000)
    window.addEventListener('message', event)
    frame.src = '/sonde.html?id=' + encodeURIComponent(id) + (autonomous ? '&autonome=1' : '')
    document.body.append(frame)
  })
}
export function checks(c: Catalog) {
  const get = (key: string) => modelProject(c.models.find((x) => x.id === key)!)
  const grant = (a: Site) => publicSite(a, c.schemas)
  const publish = (a: Site) => releaseOf(a, 0, c.schemas)
  const handlers: Record<string, () => string | Promise<string>> = {
    create() {
      const projects = c.models.map((m) => modelProject(m))
      assert(projects.length === 5 && Object.keys(c.schemas).length === 11, 'Catalogue incomplet')
      for (const p of projects) {
        const s = cleanSite(p.draft, c.schemas)
        assert(
          s.content.name && Object.keys(c.schemas).every((k) => Array.isArray(s.content[k])),
          'Identité ou collection manquante',
        )
      }
      return 'Cinq instanciations en mémoire, avec identité, brouillon et onze collections.'
    },
    clone() {
      const a = get('montnoir').draft
      a.privateNotes = uid()
      const before = JSON.stringify(a)
      const b = structure(a, get('starter').draft, 'Test', c.schemas)
      assert(!entries(b).length && !b.privateNotes, 'Contenu résiduel dans la structure')
      b.content.places.push({ id: uid(), name: 'Test' })
      b.content.name = 'Modifié'
      assert(JSON.stringify(a) === before && b.content.places.length === 1, 'Source affectée')
      return 'Structure sans données. Modification du clone sans changement de la source.'
    },
    independence() {
      const a = get('starter').draft
      assert(entries(a).length === 0, 'Starter non vide')
      for (const m of c.models.filter((m) => m.id !== 'montnoir'))
        assert(
          !/mont noir|zwarteberg|yourcenar|saint-jans-cappel|westouter/i.test(JSON.stringify(m.site)),
          'Donnée étrangère : ' + m.id,
        )
      return 'Starter vide. Aucune des cinq signatures territoriales dans les autres configurations.'
    },
    async persistence() {
      const nonce = uid()
      const { id } = await api('/api/health', 'POST', { kind: 'probe', nonce })
      try {
        await afterReload(id, nonce)
      } finally {
        await api('/api/health', 'DELETE', { id })
      }
      assert((await api('/api/health?probe=' + id)).length === 0, 'Sonde non supprimée')
      return (
        (autonomous ? 'Écriture locale IndexedDB' : 'Écriture serveur') +
        ', deux lectures dont une après rechargement réel de la page de contrôle, suppression vérifiée.'
      )
    },
    'event-causality'() {
      const s = get('starter').draft
      const key = 'Concert causalité ' + uid().slice(0, 6)
      const evt = { id: uid(), title: 'Avant', date: '2027-06-01', time: '19:00' }
      s.content.events.push(evt)
      evt.title = key
      const published = grant(s)
      assert(
        search(published, key).length === 1 && !search(published, 'Avant').length,
        'Recherche non synchronisée',
      )
      const env: Reader = {
        site: published,
        lang: 'fr',
        open: () => {},
        go: () => {},
        image: () => '',
        offline: true,
      }
      const results = views.map((view) => {
        const { host, remove } = mount(<ProgramView view={view} env={env} events={published.content.events} />)
        try {
          return host.textContent?.split(key).length === 2
        } finally {
          remove()
        }
      })
      assert(results.every(Boolean), 'Vue manquante : ' + views.filter((_, i) => !results[i]).join(', '))
      return 'Titre modifié retrouvé une fois par la recherche et une fois dans chacune des cinq vues DOM.'
    },
    archive() {
      const s = get('halle').draft
      const before = grant(s).content.events.length
      const event = s.content.events[0]
      event.archived = true
      s.content.events[1]._private = true
      const pub = grant(s)
      assert(
        before === pub.content.events.length + 2 && !entries(pub).some((x) => x.item.id === event.id),
        'Fiche privée ou archive visible',
      )
      return `Public : ${before} → ${pub.content.events.length} événements, après archivage et mise en privé.`
    },
    undo() {
      const s: any = createNativeStore()
      bindProject(s, get('atelier'))
      const name = s.getState().projects[0].site.content.name
      s.getState().editSite((site: Site) => (site.content.name = 'Après'))
      s.getState().undo()
      assert(s.getState().projects[0].site.content.name === name, 'Annulation impossible')
      s.getState().redo()
      assert(s.getState().projects[0].site.content.name === 'Après', 'Rétablissement impossible')
      return 'editSite → undo → redo via le store natif, dans une branche temporaire.'
    },
    navigation() {
      const site = grant(get('montnoir').draft)
      const { host, remove } = mount(<Visitor site={site} offline />)
      try {
        for (const id of ['programmation', 'accueil']) {
          const button = host.querySelector<HTMLButtonElement>('[data-route="' + id + '"]')
          assert(button, 'Entrée manquante : ' + id)
          flushSync(() => button!.click())
          assert(host.querySelector('[data-current="' + id + '"]'), 'Navigation échouée : ' + id)
        }
      } finally {
        remove()
      }
      return 'Deux clics réels sur le menu du lecteur : Programme, puis Accueil.'
    },
    map() {
      const s = grant(get('montnoir').draft)
      const box = document.createElement('div')
      box.style.cssText = 'position:fixed;left:-1200px;width:320px;height:200px'
      document.body.append(box)
      const map = L.map(box).setView(s.territory.center, 12)
      try {
        const options = Object.keys(bases)
        assert(
          options.length === 4 && options.every((k) => layer(k as keyof typeof bases) instanceof L.TileLayer),
          'Configuration des fonds',
        )
        s.content.places.forEach((p: Item, i: number) => {
          assert(validCoordinate(p.lat, p.lng), 'Coordonnées : ' + p.id)
          marker([p.lat, p.lng], String(p.id), i + 1).addTo(map)
        })
        s.routes.forEach((r: Item) => {
          assert(
            r.coords.length >= 2 && r.coords.every((p: number[]) => validCoordinate(p[0], p[1])),
            'Parcours : ' + r.id,
          )
          L.polyline(r.coords).addTo(map)
        })
        assert(box.querySelectorAll('.v-marker').length === s.content.places.length, 'Repères absents')
        return `Leaflet : ${s.content.places.length} repères et ${s.routes.length} parcours. Quatre couches instanciées, disponibilité réseau non testée.`
      } finally {
        map.remove()
        box.remove()
      }
    },
    'config-switch'() {
      const native: any = createNativeStore()
      bindProject(native, get('montnoir'))
      const a = native.getState().projects[0].site
      native.getState().editSite((s: Site) => (s.privateNotes = uid()))
      bindProject(native, get('starter'))
      const b = native.getState().projects[0].site
      native.getState().undo()
      assert(
        a.content.name !== b.content.name &&
          JSON.stringify(a.pages) !== JSON.stringify(b.pages) &&
          !native.getState().trail.length &&
          !entries(native.getState().projects[0].site).length,
        'Mélange des instances',
      )
      return 'Deux configurations activées. Identités et menus distincts, pile vidée.'
    },
    publish() {
      const a = get('horizon').draft
      const pub = publish(a)
      const before = JSON.stringify(pub)
      a.content.name = 'Autre'
      a.content.events.splice(0, 1)
      assert(pub.edition === 1 && before === JSON.stringify(pub), 'Publication contaminée')
      return 'Projection de publication sur copie. Identité et événements figés après deux mutations du brouillon.'
    },
    export() {
      const a = get('montnoir').draft
      const secret = uid()
      a.content.events.push({ id: uid(), title: secret, _private: true })
      a.content.places[0].contact = secret
      a.privateNotes = secret
      for (const full of [false, true]) {
        const b = bundle(a, 'montnoir', 1, c.schemas, full)
        const str = JSON.stringify(b)
        assert(
          !str.includes(secret) && b.kind === (full ? 'bundle-studio' : 'config-collections'),
          'Fuite ou format inattendu',
        )
        fromBundle(JSON.parse(str), c.schemas)
      }
      return 'Config et bundle v1 générés, reparsés, validés et contrôlés sur trois sentinelles privées.'
    },
    import() {
      const good = bundle(get('halle').draft, 'halle', 0, c.schemas)
      const before = JSON.stringify(c.models)
      const registry: Site[] = []
      registry.push(fromBundle(good, c.schemas))
      for (const invalid of [
        { ...good, format: 'autre' },
        { ...good, collections: { ...good.collections, inconnue: [] } },
      ]) {
        try {
          registry.push(fromBundle(invalid, c.schemas))
        } catch {
          continue
        }
      }
      assert(registry.length === 1 && JSON.stringify(c.models) === before, 'Import invalide accepté')
      return 'Import v1 en mémoire. Deux rejets avant mutation, modèles inchangés. Aucune écriture utilisateur.'
    },
    async 'html-reopen'() {
      const s = grant(get('montnoir').draft)
      const html = await standalone(s)
      await reopen(html, s)
      return `Lecteur lancé en iframe isolée sans accès au stockage d’origine. Identité, titre, ${s.content.places.length} lieux et ${s.content.events.length} événements lus.`
    },
    neutral() {
      const blank = neutralSite(c, 'Neutre')
      assert(
        blank.pages.length === 1 &&
          !blank.sections.length &&
          !entries(blank).length &&
          !blank.hero.frames.length &&
          !blank.routes.length,
        'La page vide impose des données.',
      )
      for (const u of c.universes) {
        const s = createProjectFromUniverse(installUniverse(emptyManager(), u.id, c), [u.id], 'Neutre', c)
        assert(
          s.content.name === 'Neutre' &&
            !s.content.signature &&
            !entries(s).length &&
            !s.hero.frames.length &&
            !s.routes.length &&
            s.library.universes.length === 1,
          'Héritage non autorisé : ' + u.id,
        )
      }
      return `Création vide et ${c.universes.length} univers natifs sans fiche, média ni itinéraire hérité.`
    },
    manifest() {
      const u = c.universes.find((v) => v.id === 'mariage')!
      assert(validateUniverse(u, c, true).ok, 'Le contrat natif ne passe pas la validation.')
      const invalid = [
        { version: 'incorrect' },
        { instruments: [{ id: 'incompatible', version: '^1.0.0' }] },
        { permissions: ['project:compose', 'write:private'] },
        { relations: [{ from: 'events', field: 'place', to: 'people' }] },
        { schemas: { unknown: ['name'] } },
        { license: 'inconnue' },
        { dependencies: [{ id: 'aime-core', version: '^9.0.0' }] },
        { script: 'interdit' },
      ]
      for (const delta of invalid)
        assert(!validateUniverse({ ...u, ...delta }, c, true).ok, 'Déclaration interdite acceptée.')
      return `Contrat natif accepté et ${invalid.length} mutations interdites rejetées.`
    },
    lifecycle() {
      const m = {
        ...c.universes[0],
        id: 'cycle-interne',
        author: 'Contrôle éphémère',
        license: 'CC0-1.0',
        notice: 'CC0-1.0 · essai local',
      }
      let r = registerUniverse(emptyManager(), m, c)
      assert(!r.installed[m.id], 'Installation automatique')
      r = installUniverse(r, m.id, c)
      const p = createProjectFromUniverse(r, [m.id], 'A', c)
      r = updateUniverse(r, { ...m, version: '1.0.1' }, c)
      const restored = JSON.parse(JSON.stringify(exportUniverse(r, m.id, c)))
      assert(restored.version === '1.0.1' && r.installed[m.id] === restored.version, 'Échec de la mise à jour')
      r = uninstallUniverse(r, m.id, c)
      assert(!r.installed[m.id] && p.library.universes[0].version === '1.0.0', 'Projet existant altéré')
      return 'Registre temporaire : déclaration, installation explicite, projet, mise à jour, export et désinstallation sans mutation rétroactive.'
    },
    coexist() {
      const reg = installUniverse(installUniverse(emptyManager(), 'mariage', c), 'territoires', c)
      const wedding = createProjectFromUniverse(reg, ['mariage'], 'A', c),
        region = createProjectFromUniverse(reg, ['territoires'], 'B', c),
        mix = createProjectFromUniverse(reg, ['mariage', 'territoires'], 'C', c)
      const before = JSON.stringify(wedding)
      region.content.events.push({ id: uid(), title: uid() })
      region.content.name = 'D'
      assert(
        before === JSON.stringify(wedding) &&
          !wedding.pages.some((p: Item) => p.id === 'carte') &&
          !entries(mix).length,
        'Contamination entre créations',
      )
      const ids = mix.library.instruments.map((t: Item) => t.id)
      assert(ids.length === new Set(ids).size, 'Instrument en double')
      return 'Projets Mariage natif et Territoires isolés. Fusion des structures sans dupliquer les instruments.'
    },
    tools() {
      let site = neutralSite(c, 'Instruments')
      const ready = c.instruments.filter((t) => t.ready)
      for (const tool of ready) {
        site = installInstrument(site, tool.id, c)
        site = installInstrument(site, tool.id, c)
        assert(
          site.library.instruments.filter((i: Item) => i.id === tool.id && i.version === tool.version)
            .length === 1,
          'Doublon ou version incorrecte : ' + tool.id,
        )
      }
      const sample = site.library.instruments.find((i: Item) => i.id === 'calendar')
      sample.version = '1.0.0'
      site.content.events.push({ id: uid(), title: 'Avant migration', date: '2027-05-14' })
      const current = c.instruments.find((t) => t.id === 'calendar')!.version
      const upgrade = {
        kind: 'instrument',
        resource: 'calendar',
        operation: 'update',
        expectedPin: sample.version,
        targetVersion: current,
        settings: { weekStart: 'sunday' },
        approved: true,
      }
      const checkpoint = saveVersion([], site, 'Avant migration', c.schemas)
      const before = JSON.stringify(site.content)
      site = changeInstrument(site, upgrade, c)
      assert(
        site.library.instruments.some((i: Item) => i.id === 'calendar' && i.version === current),
        'Version du calendrier non actualisée',
      )
      const { host, remove } = mount(<Visitor site={grant(site)} initialPage="programmation" offline />)
      try {
        assert(
          host.querySelector('[data-view="calendrier"]')?.textContent?.includes('Avant migration'),
          'Événement non retrouvé dans la vue mise à jour',
        )
        assert(
          host.querySelector('.v-calendar>b')?.textContent?.startsWith('dim'),
          'Début de semaine non appliqué',
        )
      } finally {
        remove()
      }
      const removed = changeInstrument(
        site,
        { ...upgrade, operation: 'uninstall', expectedPin: current, settings: {} },
        c,
      )
      const restored = restoreVersion(checkpoint, checkpoint[0].id, c.schemas)
      assert(
        before === JSON.stringify(removed.content) &&
          !removed.library.instruments.some((p: Item) => p.id === 'calendar') &&
          restored.library.instruments.some((p: Item) => p.id === 'calendar' && p.version === '1.0.0'),
        'Retrait ou restauration incomplet',
      )
      return `${ready.length} contrats installés deux fois sans doublon. Calendrier 1.0.0 → ${current} : rendu du dimanche, retrait et restauration vérifiés sans altérer les fiches.`
    },
    playlist() {
      const initial = createSimulation(c.playlist),
        id = uid()
      const s = transition(initial, {
        op: 'propose',
        id,
        actor: 'guest-1',
        title: 'Titre témoin',
        artist: 'Groupe test',
        moment: 'party',
      })
      const received = (x: Item, key: string) =>
        visibleMusic(x.data, actorOf(x.data, key)).some((t: Item) => t.id === id)
      assert(received(s, 'owner') && !received(s, 'dj'), 'Suggestion non cloisonnée')
      const denied = transition(s, { op: 'approve', actor: 'guest-1', track: id })
      assert(denied.log.at(-1).result === 'denied' && denied.data === s.data, 'Contrôle de rôle absent')
      const ok = transition(denied, { op: 'approve', actor: 'owner', track: id })
      assert(received(ok, 'dj'), 'Régie non actualisée')
      const back = transition(ok, { op: 'undo' })
      assert(!received(back, 'dj') && received(back, 'owner'), 'Retour arrière invalide')
      return 'Proposition, refus d’accès, validation, régie et retour arrière sur un seul registre fictif en mémoire. Aucun espace UNION utilisé.'
    },
    versions() {
      const s = createProjectFromUniverse(
        installUniverse(emptyManager(), 'mariage', c),
        ['mariage'],
        'Version originale',
        c,
      )
      const list = saveVersion([], s, 'Initiale', c.schemas)
      s.content.name = 'Après'
      const back = restoreVersion(list, list[0].id, c.schemas)
      const fresh = fromBundle(bundle(back, 'starter', 0, c.schemas, true), c.schemas)
      assert(
        back.content.name === 'Version originale' &&
          fresh.library.universes[0].id === 'mariage' &&
          fresh.style.program === s.style.program,
        'Restauration ou réimport divergent',
      )
      return 'Instantané indépendant restauré puis réimporté au format v1 avec configuration et versions épinglées.'
    },
  }
  return handlers
}
export async function run(c: Catalog, report: (results: Result[], active: string) => void) {
  const cases = checks(c),
    results: Result[] = []
  for (const { id } of c.scenarios) {
    report([...results], id)
    await new Promise((r) => setTimeout(r, 30))
    const before = performance.now()
    try {
      const detail = await cases[id]()
      results.push({ id, detail, ms: Math.round(performance.now() - before), status: 'ok' })
    } catch (e) {
      results.push({
        id,
        detail: notifyError(e),
        ms: Math.round(performance.now() - before),
        status: navigator.onLine ? 'error' : 'offline',
      })
    }
  }
  report([...results], '')
  return results
}
