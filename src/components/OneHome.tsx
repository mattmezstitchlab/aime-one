import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  Archive,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Grid2X2,
  History,
  LayoutTemplate,
  List,
  Menu,
  Monitor,
  Moon,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import {
  api,
  autonomous,
  modelProject,
  notifyError,
  type StudioContext,
  type Panel,
  type Item,
} from '../studio'
import { fold, mediaUrl } from '../../lib/model.js'
import { Field, Modal } from './Common'
import { UniverseManager, ResourceInfo, resources, type Resource, Glyph } from './UniverseManager'
import './one.css'
export function Mark() {
  return (
    <svg viewBox="0 0 40 34" width="40" height="34" aria-hidden="true" className="one-mark" fill="currentColor">
      <path d="M0 32 15.4 2h7.7L7.7 32H0ZM11.5 32l13.4-26L40 32h-8.2l-7.1-12.8L18.9 32z" />
    </svg>
  )
}
export function Wordmark() {
  return (
    <span className="one-wordmark">
      <Mark />
      <span>
        AIME <b>ONE</b>
      </span>
    </span>
  )
}
export const homePanels = ['home', 'my-projects', 'templates', 'universes', 'instruments', 'market', 'settings']
const nav: Partial<Record<Panel, string>> = {
  home: 'Accueil',
  'my-projects': 'Projets',
  universes: 'Univers',
  templates: 'Modèles',
  instruments: 'Instruments',
  market: 'Market',
  settings: 'Réglages',
}
function Orbit() {
  return (
    <svg
      className="one-orbit"
      viewBox="0 0 200 140"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".76"
    >
      {Array.from({ length: 28 }, (_, i) => (
        <ellipse
          key={i}
          cx={127 + i * 0.3}
          cy={54 + i * 0.6}
          rx={78 + i * 0.2}
          ry={26 + i * 0.35}
          transform={`rotate(${i * 3.1 - 64} 122 57)`}
        />
      ))}
    </svg>
  )
}
function Shortcut({
  title,
  Icon,
  main,
  click,
  alt,
}: {
  title: string
  Icon: LucideIcon
  main?: boolean
  click: () => void
  alt?: string
}) {
  return (
    <button className={'one-shortcut' + (main ? ' featured' : '')} onClick={click} title={alt}>
      {main && <Orbit />}
      <Icon size={28} strokeWidth={1.65} />
      <ArrowUpRight className="one-corner" size={18} strokeWidth={1.65} />
      <strong>{title}</strong>
    </button>
  )
}
function Cover({ p }: { p: Item }) {
  const name = p.display || p.name
  return (
    <div className={'one-cover theme-' + (p.art || 'plain')}>
      {p.cover && <img alt="" src={mediaUrl(p.cover)} loading="eager" />}
      <div className="one-cover-name" aria-hidden="true">
        {p.art === 'ridge' && (
          <svg fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" viewBox="0 0 64 40">
            <circle cx="42" cy="8" r="5" />
            <path d="M3 27Q9 26 16 17Q24 8 34 18T61 27M3 33Q9 32 17 23Q24 14 34 24T61 33M13 36Q24 20 34 30L43 36" />
          </svg>
        )}
        {p.art === 'tide' && (
          <svg viewBox="0 0 60 40" stroke="currentColor" fill="none" strokeWidth="2">
            <path d="M3 26C18 3 35 42 57 13M3 32C18 9 35 48 57 19M3 20C18-3 35 36 57 7" />
          </svg>
        )}
        {p.art === 'craft' && (
          <svg viewBox="0 0 52 33" stroke="currentColor" strokeWidth="1.25" fill="none">
            {Array.from({ length: 7 }, (_, i) => (
              <path key={i} d={`M${3 + i * 3} 31v-5a${23 - i * 3} ${23 - i * 3} 0 0 1 ${46 - i * 6} 0v5`} />
            ))}
          </svg>
        )}
        <span>{name}</span>
        {p.note && <small>{p.note}</small>}
      </div>
    </div>
  )
}
function demos(ctx: StudioContext) {
  return ctx.catalog.examples.map((p) => ({
    ...p,
    demo: true,
    archived: false,
    universeName: ctx.catalog.universes.find((u) => u.id === p.universe)?.name || 'Personnalisé',
  }))
}
function projects(ctx: StudioContext): Item[] {
  return [...ctx.rows.map((r) => ({ ...r, universeName: r.universeName || 'Personnalisé' })), ...demos(ctx)]
}
function Gallery({ ctx, all = false }: { ctx: StudioContext; all?: boolean }) {
  const [view, mode] = useState<'grid' | 'list'>('grid'),
    [filter, setFilter] = useState(''),
    [q, setQ] = useState(''),
    [menu, setMenu] = useState(''),
    [section, setSection] = useState('all'),
    [target, select] = useState<Item | null>(null),
    [busy, start] = useState(false)
  const [sort, setSort] = useState('recent'),
    [action, setAction] = useState(''),
    [name, rename] = useState(''),
    [error, err] = useState('')
  const fav = ctx.manager.favorites
  const group = projects(ctx)
  const options = [...new Set<string>(group.filter((p) => !p.archived).map((p) => p.universeName))]
  const choices = group.filter(
    (p) =>
      (section === 'archived' ? p.archived : !p.archived) &&
      (section !== 'owned' || !p.demo) &&
      (section !== 'favorites' || fav.includes(p.id)) &&
      (section !== 'demo' || p.demo) &&
      (!filter || p.universeName === filter) &&
      fold(p.name + ' ' + p.universeName).includes(fold(q)),
  )
  if (sort === 'name') choices.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  function close() {
    setMenu('')
    select(null)
    err('')
  }
  function ask(p: Item, which: string) {
    setMenu('')
    select(p)
    setAction(which)
    rename(which === 'copy' ? p.name + ' — copie' : p.name)
    err('')
  }
  async function favorite(p: Item) {
    try {
      await ctx.manage('favorite', { id: p.id })
    } catch (e) {
      ctx.notify(notifyError(e))
    }
  }
  async function mutate() {
    if (!target) return
    start(true)
    err('')
    try {
      await ctx.flush()
      if (action === 'copy') {
        if (!name.trim()) throw Error('Nom requis.')
        if (target.demo) {
          const m = ctx.catalog.examples.find((r) => r.id === target.id)!
          const site = structuredClone(m.site)
          site.content.name = name.trim()
          await ctx.create({ action: 'fork', origin: m.origin, site })
        } else await ctx.create({ action: 'duplicate', id: target.id, name: name.trim() })
      } else {
        if (action === 'rename' && !name.trim()) throw Error('Nom requis.')
        await api('/api/projects', action === 'delete' ? 'DELETE' : 'PUT', {
          id: target.id,
          action,
          revision: target.revision,
          name: name.trim(),
        })
        await ctx.refresh()
        if (ctx.current.id === target.id)
          ctx.install(modelProject(ctx.catalog.models.find((m) => m.id === 'starter')!))
        ctx.notify(
          action === 'archive'
            ? 'Projet archivé'
            : action === 'delete'
              ? 'Projet supprimé'
              : action === 'restore'
                ? 'Projet restauré'
                : 'Projet renommé',
        )
      }
      close()
    } catch (e) {
      err(notifyError(e))
    } finally {
      start(false)
    }
  }
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenu('')
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const title =
    section === 'favorites'
      ? 'Favoris'
      : section === 'owned'
        ? 'Mes créations'
        : section === 'archived'
          ? 'Archives'
          : section === 'demo'
            ? 'Démonstrateurs'
            : 'Tous les projets'
  return (
    <section className={'one-gallery ' + (all ? 'all' : '')}>
      {all && (
        <>
          <div className="one-heading">
            <div>
              <h1>Projets</h1>
            </div>
            <div className="one-actions">
              <button className="secondary" onClick={() => ctx.setDialog('import')}>
                <Upload size={16} />
                Importer
              </button>
              <button className="primary" onClick={() => ctx.setDialog('create')}>
                <Plus size={17} />
                Nouveau projet
              </button>
            </div>
          </div>
          <div className="one-filter-line">
            <div className="one-pills">
              {Object.entries({
                all: 'Tous',
                owned: 'Mes créations',
                favorites: 'Favoris',
                demo: 'Démonstrateurs',
                archived: 'Archives',
              }).map(([k, v]) => (
                <button
                  key={k}
                  aria-pressed={section === k}
                  onClick={() => {
                    setSection(k)
                    setFilter('')
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
            <label className="one-query">
              <Search size={16} />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un projet…"
                aria-label="Rechercher un projet"
              />
            </label>
          </div>
        </>
      )}
      {menu && <button aria-label="Fermer le menu" className="one-shield" onClick={() => setMenu('')} />}
      <div className="one-gallery-bar">
        <div className="one-section-title">
          {all ? (
            <h2>{title}</h2>
          ) : (
            <>
              <h2>{section === 'favorites' ? 'Favoris' : 'Projets récents'}</h2>
              <button className="one-all" onClick={() => ctx.setPanel('my-projects')}>
                Tout voir <ArrowRight size={15} />
              </button>
            </>
          )}
        </div>
        <div className="one-gallery-tools">
          {!all && (
            <button
              aria-label="Favoris uniquement"
              aria-pressed={section === 'favorites'}
              title="Favoris"
              className="one-fav-toggle"
              onClick={() => setSection(section === 'favorites' ? 'all' : 'favorites')}
            >
              <Star size={17} fill={section === 'favorites' ? 'currentColor' : 'none'} />
            </button>
          )}
          <label className="one-select">
            {filter || 'Tous les univers'}
            <ChevronDown size={15} />
            <select aria-label="Filtrer par univers" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Tous les univers</option>
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {all && (
            <button
              className="one-sort"
              title="Trier"
              onClick={() => setSort(sort === 'name' ? 'recent' : 'name')}
            >
              <ArrowDownUp size={15} />
              {sort === 'name' ? 'A–Z' : 'Récents'}
            </button>
          )}
          <div className="one-mode">
            <button
              aria-label="Vue mosaïque"
              title="Vue mosaïque"
              aria-pressed={view === 'grid'}
              onClick={() => mode('grid')}
            >
              <Grid2X2 size={17} />
            </button>
            <button
              aria-label="Vue liste"
              title="Vue liste"
              aria-pressed={view === 'list'}
              onClick={() => mode('list')}
            >
              <List size={19} />
            </button>
          </div>
        </div>
      </div>
      {!choices.length ? (
        <div className="empty">
          {section === 'favorites'
            ? 'Ajoutez une étoile à un projet pour le retrouver ici.'
            : section === 'archived'
              ? 'Aucun projet archivé.'
              : 'Aucun projet dans cette sélection.'}
          <button
            className="secondary"
            onClick={() => {
              setSection('all')
              setQ('')
              setFilter('')
            }}
          >
            Afficher tous les projets
          </button>
        </div>
      ) : (
        <div className={'one-cards ' + view}>
          {choices.slice(0, all ? undefined : 6).map((p) => {
            const favoriteOn = fav.includes(p.id)
            return (
              <article key={p.id} className={'one-card ' + (menu === p.id ? 'selected' : '')}>
                <button
                  className="one-open"
                  title={p.demo ? 'Démonstration · les modifications créent une copie' : p.name}
                  aria-label={'Ouvrir ' + p.name}
                  onClick={() => (p.archived ? ask(p, 'restore') : void ctx.switchProject(p.id))}
                >
                  <Cover p={p} />
                  <div className="one-caption">
                    <h3>{p.name}</h3>
                    <small>
                      {p.universeName}
                      {!p.demo && (
                        <>
                          {' '}
                          <i />{' '}
                          {p.publication
                            ? (autonomous ? 'Local · v' : 'Publié · v') + p.edition
                            : 'Brouillon privé'}
                        </>
                      )}
                      {p.demo && all && (
                        <>
                          {' '}
                          <i /> Démonstration
                        </>
                      )}
                    </small>
                  </div>
                </button>
                {!p.archived && (
                  <button
                    aria-pressed={favoriteOn}
                    aria-label={(favoriteOn ? 'Retirer des favoris : ' : 'Ajouter aux favoris : ') + p.name}
                    className="one-card-star"
                    onClick={() => void favorite(p)}
                  >
                    <Star size={16} fill={favoriteOn ? 'currentColor' : 'none'} />
                  </button>
                )}
                <div className="one-dots-wrap">
                  <button
                    className="one-dots"
                    aria-label={'Options : ' + p.name}
                    aria-expanded={menu === p.id}
                    onClick={() => setMenu(menu === p.id ? '' : p.id)}
                  >
                    <MoreHorizontal size={20} />
                  </button>
                  {menu === p.id && (
                    <div className="one-fly card-fly" onClick={() => setMenu('')}>
                      {p.archived ? (
                        <>
                          <button onClick={() => ask(p, 'restore')}>
                            <RotateCcw />
                            Restaurer
                          </button>
                          <button onClick={() => ask(p, 'delete')}>
                            <Trash2 />
                            Supprimer
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => void ctx.switchProject(p.id)}>
                            <FolderOpen />
                            Ouvrir le projet
                          </button>
                          <button onClick={() => void favorite(p)}>
                            <Star />
                            {favoriteOn ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                          </button>
                          <button onClick={() => ask(p, 'copy')}>
                            <Copy />
                            Dupliquer
                          </button>
                          {!p.demo && (
                            <>
                              <button onClick={() => ask(p, 'rename')}>
                                <FilePlus2 />
                                Renommer
                              </button>
                              <button onClick={() => void ctx.switchProject(p.id, 'versions')}>
                                <History />
                                Versions et partage
                              </button>
                            </>
                          )}
                          <button onClick={() => void ctx.switchProject(p.id, 'exports')}>
                            <Download />
                            Exporter
                          </button>
                          {!p.demo && (
                            <button onClick={() => ask(p, 'archive')}>
                              <Archive />
                              Archiver
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
      {target && (
        <Modal
          title={
            (
              {
                copy: 'Dupliquer',
                rename: 'Renommer',
                archive: 'Archiver',
                restore: 'Restaurer',
                delete: 'Supprimer',
              } as Record<string, string>
            )[action] + ' le projet'
          }
          close={close}
          kicker={target.name}
        >
          {['copy', 'rename'].includes(action) ? (
            <Field label="Nom du projet" value={name} set={rename} max={110} />
          ) : (
            <p>
              {action === 'archive'
                ? 'Le brouillon est conservé. Les partages et la publication seront retirés.'
                : action === 'delete'
                  ? 'Cette suppression est définitive.'
                  : 'Le projet réapparaîtra dans vos créations, sans publication.'}
            </p>
          )}
          {action === 'copy' && (
            <p>Nouvelle copie filtrée du projet, sans notes privées, archives, partages ni publication.</p>
          )}
          {error && (
            <p role="alert" className="danger-text">
              {error}
            </p>
          )}
          <div className="one-actions">
            <button className="secondary" disabled={busy} onClick={close}>
              Annuler
            </button>
            <button
              className={action === 'delete' ? 'danger' : 'primary'}
              onClick={() => void mutate()}
              disabled={busy}
            >
              Confirmer
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
function Preferences({ ctx }: { ctx: StudioContext }) {
  const [plan, setPlan] = useState(''),
    [rights, change] = useState<Record<string, string>>({}),
    [error, err] = useState(''),
    [busy, start] = useState(false)
  const selection = ctx.catalog.plans.find((p) => p.id === plan)
  async function save() {
    start(true)
    try {
      await ctx.manage('propose', { id: plan, rights })
      setPlan('')
      ctx.notify('Proposition enregistrée, sans activation.')
    } catch (e) {
      err(notifyError(e))
    } finally {
      start(false)
    }
  }
  return (
    <div className="one-preferences">
      <h1>Réglages</h1>
      <div className="one-settings-row">
        <div>
          <h3>{autonomous ? 'Mode autonome' : 'Espace de démonstration'}</h3>
          <p>
            {autonomous
              ? 'Les projets et réglages sont conservés dans ce navigateur uniquement. Le partage distant est indisponible.'
              : 'Les brouillons locaux et les brouillons du serveur restent séparés.'}{' '}
            UNION et les services musicaux ne sont pas connectés.
          </p>
        </div>
        <a className="secondary" href={autonomous ? '/' : '/?autonome=1'}>
          {autonomous ? 'Revenir à l’accueil' : 'Démo autonome'} <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="one-settings-row">
        <div>
          <h3>Apparence</h3>
          <p>Ce réglage ne modifie pas l’identité de vos projets.</p>
        </div>
        <Theme ctx={ctx} />
      </div>
      <div className="one-settings-row">
        <div>
          <h3>Licences</h3>
          <p>
            Registre de préparation, sans tarif ni activation. Les propositions ne confèrent aucun droit
            commercial.
          </p>
        </div>
      </div>
      <div className="one-plans">
        {ctx.catalog.plans.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setPlan(p.id)
              change(
                ctx.manager.licenses[p.id]?.rights || {
                  engine: 'pending',
                  universes: 'pending',
                  extensions: 'pending',
                  cloud: 'pending',
                },
              )
              err('')
            }}
          >
            <strong>
              {p.name}
              <ChevronRight size={16} />
            </strong>
            <small>
              {ctx.manager.licenses[p.id]
                ? 'Proposition v' + ctx.manager.licenses[p.id].version
                : 'À configurer'}
            </small>
          </button>
        ))}
      </div>
      <div className="one-settings-row">
        <div>
          <h3>Confidentialité</h3>
          <p>
            {autonomous
              ? 'Stockage local dans IndexedDB, non chiffré par l’application.'
              : 'Démo liée à ce navigateur pendant 30 jours. Les invitations sont en lecture seule et à usage unique.'}{' '}
            Pas de compte de production. Utilisez des données non sensibles et conservez vos exports.
          </p>
        </div>
        <a className="secondary" target="_blank" rel="noreferrer" href="/kit/universes.txt">
          Distribution et droits <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="one-settings-row">
        <div>
          <h3>Administration</h3>
          <p>System Health, non-régression, Design System et documentation technique.</p>
        </div>
        <div className="one-actions">
          <button className="secondary" onClick={() => ctx.setPanel('docs')}>
            Sources et tests
          </button>
          <button className="primary" onClick={() => ctx.setPanel('health')}>
            Administration <ArrowRight size={16} />
          </button>
        </div>
      </div>
      <div className="one-settings-row">
        <div>
          <h3>AIME ONE · Universal Creative Software</h3>
          <p>One source. Infinite possibilities.</p>
        </div>
        <span>v{ctx.catalog.version}</span>
      </div>
      {selection && (
        <Modal title={selection.name} kicker="Proposition de licence" close={() => setPlan('')}>
          <p>{selection.description}</p>
          {Object.entries({
            engine: 'Moteur AIME ONE',
            universes: 'Univers et templates',
            extensions: 'Extensions',
            cloud: 'Services cloud',
          }).map(([k, name]) => (
            <label key={k} className="field">
              <span>{name}</span>
              <select value={rights[k]} onChange={(e) => change((v) => ({ ...v, [k]: e.target.value }))}>
                <option value="pending">À définir</option>
                <option value="requested">À inclure dans la proposition</option>
                <option value="excluded">Exclu</option>
              </select>
            </label>
          ))}
          <p>Activation et mise à niveau commerciales non connectées. Une proposition n’est pas une licence.</p>
          {error && <p className="danger-text">{error}</p>}
          <button className="primary" disabled={busy} onClick={() => void save()}>
            Enregistrer la proposition
          </button>
        </Modal>
      )}
    </div>
  )
}
function Theme({ ctx }: { ctx: StudioContext }) {
  return (
    <div className="switch">
      {Object.entries({ light: 'Clair', dark: 'Sombre', auto: 'Auto' }).map(([k, l]) => {
        const Icon = k === 'light' ? Sun : k === 'dark' ? Moon : Monitor
        return (
          <button
            key={k}
            onClick={() => void ctx.manage('theme', { value: k }).catch((e) => ctx.notify(notifyError(e)))}
            aria-pressed={ctx.manager.theme === k}
          >
            <Icon size={15} />
            {l}
          </button>
        )
      })}
    </div>
  )
}
function Finder({ ctx, close }: { ctx: StudioContext; close: () => void }) {
  const [q, setQ] = useState(''),
    [resource, choose] = useState<Resource | null>(null)
  const filter = (r: Item) => fold(r.name).includes(fold(q))
  const rows = projects(ctx).filter((i) => !i.archived && filter(i))
  const other = resources(ctx).filter(filter)
  if (resource) return <ResourceInfo ctx={ctx} r={resource} close={close} />
  return (
    <Modal title="Rechercher dans AIME ONE" close={close} wide>
      <label className="one-query">
        <Search size={18} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Projet, modèle, instrument, univers…"
          type="search"
          aria-label="Rechercher"
        />
      </label>
      <div className="one-finder">
        {rows.length > 0 && <h4>Projets</h4>}
        {rows.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              close()
              void ctx.switchProject(p.id)
            }}
          >
            {p.cover ? <img alt="" src={mediaUrl(p.cover)} /> : <FolderOpen size={18} />} {p.name}
            <ArrowUpRight size={15} />
          </button>
        ))}
        {other.length > 0 && <h4>Bibliothèque</h4>}
        {other.map((i) => (
          <button key={i.id} onClick={() => choose(i)}>
            <Glyph item={i} size={18} /> {i.name}
            <ArrowUpRight size={15} />
          </button>
        ))}
        {!rows.length && !other.length && <p className="muted">Aucun résultat.</p>}
      </div>
    </Modal>
  )
}
export function OneHome({ ctx }: { ctx: StudioContext }) {
  const [menu, setMenu] = useState('')
  const main = useRef<HTMLDivElement>(null)
  const close = () => setMenu('')
  const go = (k: Panel) => {
    close()
    ctx.setPanel(k)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') close()
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setMenu('search')
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    main.current?.scrollTo(0, 0)
    close()
  }, [ctx.panel])
  return (
    <div className="one-home" ref={main}>
      <header className="one-header">
        <div className="one-header-inside">
          <button className="one-mobile-menu" aria-label="Navigation" onClick={() => setMenu('nav')}>
            <Menu size={22} />
          </button>
          <button className="one-home-link" onClick={() => go('home')} aria-label="AIME ONE · Accueil">
            <Wordmark />
          </button>
          <nav className={menu === 'nav' ? 'open' : ''} aria-label="Navigation principale">
            {Object.entries(nav).map(([k, label]) => (
              <button
                key={k}
                aria-current={ctx.panel === k ? 'page' : undefined}
                onClick={() => go(k as Panel)}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="one-head-tools">
            <button aria-label="Rechercher" title="Rechercher · Ctrl K" onClick={() => setMenu('search')}>
              <Search />
            </button>
            <button className="one-help" aria-label="Aide" title="Aide" onClick={() => setMenu('help')}>
              <CircleHelp />
            </button>
            <i />
            <button
              className="one-profile"
              aria-label="Mon espace"
              title="Mon espace"
              onClick={() => setMenu('profile')}
            >
              <span>AO</span>
              <ChevronDown size={14} />
            </button>
            {menu === 'profile' && (
              <div className="one-fly">
                <strong>Mon espace</strong>
                <small>{autonomous ? 'Mode autonome · Ce navigateur' : 'Démonstration · Ce navigateur'}</small>
                <Theme ctx={ctx} />
                <button onClick={() => go('settings')}>
                  <Settings />
                  Réglages et licences
                </button>
                <button onClick={() => go('health')}>
                  <ShieldCheck />
                  Administration
                </button>
                <button onClick={() => go('docs')}>
                  <FilePlus2 />
                  Sources et tests
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      {['profile', 'nav'].includes(menu) && (
        <button aria-label="Fermer le menu" className="one-shield behind-nav" onClick={close} />
      )}
      <main className="one-content">
        {ctx.panel === 'home' ? (
          <>
            <div className="pl-launch-row">
              <h1>Que souhaitez-vous créer&nbsp;?</h1>
              <button className="pl-launch" onClick={() => ctx.simulatePlaylist()}>
                <img src="/photos/cover-playlist.webp" alt="" />
                <span>
                  <small>Simulation multi-acteurs</small>Playlist collaborative
                </span>
                <ArrowUpRight size={17} />
              </button>
            </div>
            <div className="one-shortcuts">
              <Shortcut title="Créer un projet vide" main Icon={Plus} click={() => ctx.setDialog('blank')} />
              <Shortcut title="Choisir un modèle" Icon={LayoutTemplate} click={() => go('templates')} />
              <Shortcut title="Importer un projet" Icon={Upload} click={() => ctx.setDialog('import')} />
              <Shortcut
                title="Ouvrir un projet"
                alt="Ouvrir un projet existant"
                Icon={FolderOpen}
                click={() => go('my-projects')}
              />
            </div>
            <Gallery key="home" ctx={ctx} />
          </>
        ) : ctx.panel === 'my-projects' ? (
          <Gallery all key="all" ctx={ctx} />
        ) : ctx.panel === 'settings' ? (
          <Preferences ctx={ctx} />
        ) : (
          <UniverseManager ctx={ctx} key={ctx.panel} />
        )}
      </main>
      <footer className="one-foot">
        <span>AIME ONE · Universal Creative Software</span>
        <span>One source. Infinite possibilities.</span>
      </footer>
      {menu === 'search' && <Finder ctx={ctx} close={close} />}
      {menu === 'help' && (
        <Modal title="AIME ONE" kicker="Universal Creative Software" close={close}>
          <p>
            Créez un projet vide ou ouvrez un démonstrateur. La première modification crée une copie dans votre
            espace. Les originaux restent disponibles.
          </p>
          <p>
            Dans Univers, combinez des configurations sans leurs données. Dans le Market, essayez les
            instruments, consultez leurs permissions et choisissez le projet à enrichir.
          </p>
          <p>
            Les brouillons de démonstration sont liés au navigateur. N’utilisez pas de données sensibles.
            Conservez un export HTML pour la lecture hors ligne et un bundle JSON pour réimporter vos contenus
            autorisés.
          </p>
          <div className="one-actions">
            <button className="secondary" onClick={() => go('docs')}>
              Documentation
            </button>
            <button className="primary" onClick={() => go('universes')}>
              Universe Manager <ArrowRight size={15} />
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
