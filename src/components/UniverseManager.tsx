import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  FileJson,
  PackagePlus,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  Globe2,
  PanelsTopLeft,
  Shapes,
  SwatchBook,
  CalendarDays,
  ScanSearch,
  Grid2X2,
  Accessibility,
  Languages,
  Clock,
  FileText,
  Map,
  Network,
  ChartColumn,
  Aperture,
  Image,
  Megaphone,
  ShieldCheck,
  Database,
  List,
  Waves,
  Sparkles,
  CalendarRange,
  ListMusic,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api, download, notifyError, type StudioContext, type Item } from '../studio'
import { universes, format as manifestFormat } from '../../lib/universes.js'
import { fold, mediaUrl } from '../../lib/model.js'
import { Field, Modal } from './Common'
import { readManifest } from '../manifest'
import { resourceState, states } from '../../lib/instruments.js'
import { families } from '../../lib/trial.js'
import { TryButton, TryProject, Contract, Visibility } from './Trial'
import {
  Choice,
  DemoButton,
  InstrumentInfo,
  ResourceDemo,
  StateTag,
  UnionButton,
  UnionContract,
} from './Capabilities'
export type Resource = Item & { kind: string; id: string; name: string; version: string }
const icons: Record<string, LucideIcon> = {
  universe: Globe2,
  template: PanelsTopLeft,
  instrument: Shapes,
  design: SwatchBook,
  calendar: CalendarDays,
  playlist: ListMusic,
  agenda: CalendarRange,
  timeline: Clock,
  search: ScanSearch,
  mosaic: Grid2X2,
  accessibility: Accessibility,
  multilingual: Languages,
  documents: FileText,
  cartography: Map,
  causality: Network,
  simulator: ChartColumn,
  dial: Aperture,
  gallery: Image,
  communication: Megaphone,
  admin: ShieldCheck,
  collections: Database,
  form: List,
  discovery: Sparkles,
  association: Waves,
}
const kinds: Record<string, string> = families
export function resources(ctx: StudioContext): Resource[] {
  const { catalog: c, manager: m } = ctx
  const all = universes(c, m).map((u: Item) => ({
    ...u,
    kind: 'universe',
    external: !!m.custom[u.id],
    installed: m.installed[u.id] === u.version,
    cover: c.models.concat(c.examples).find((i) => i.universe === u.id)?.cover,
  }))
  return [
    ...c.instruments.filter((t) => t.id === 'playlist'),
    ...all,
    ...c.models,
    ...c.instruments.filter((t) => t.id !== 'playlist'),
    ...c.designs,
  ] as Resource[]
}
export function Glyph({ item, size = 24 }: { item: Item; size?: number }) {
  const Icon = icons[item.id] || icons[item.kind] || Globe2
  return <Icon size={size} strokeWidth={1.55} />
}
export function ImportPack({
  ctx,
  close,
  update,
}: {
  ctx: StudioContext
  close: () => void
  update?: Resource
}) {
  const [raw, setRaw] = useState<any>(),
    [error, err] = useState(''),
    [busy, setBusy] = useState(false),
    [source, setSource] = useState(''),
    [report, setReport] = useState<any>(),
    [approved, setApproved] = useState(false)
  async function read(f?: File) {
    if (!f) return
    err('')
    setReport(null)
    setRaw(null)
    setApproved(false)
    setBusy(true)
    try {
      const { value, entry } = await readManifest(f)
      setRaw(value)
      setSource(entry)
      if (update && value.id !== update.id)
        throw Error('Ce fichier ne correspond pas à l’univers à mettre à jour.')
      const verified = await api('/api/universes', 'POST', { action: 'validate', manifest: value })
      setReport(verified)
    } catch (e) {
      err(notifyError(e))
    } finally {
      setBusy(false)
    }
  }
  async function submit() {
    setBusy(true)
    try {
      if (report?.native) {
        await ctx.manage('install', { id: raw.id })
        ctx.notify('Configuration native installée.')
      } else {
        await ctx.manage(update ? 'update' : 'register', { manifest: raw })
        ctx.notify(
          update
            ? 'Version mise à jour, projets existants inchangés.'
            : 'Univers enregistré. L’installation reste facultative.',
        )
      }
      close()
    } catch (e) {
      err(notifyError(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title={update ? 'Mettre à jour un univers' : 'Importer un univers'}
      close={close}
      kicker="Universe Manager"
      wide
    >
      <p>
        Choisissez le manifeste JSON ou une archive ZIP contenant <code>aime-one/manifest.json</code>. Seules
        les données du manifeste sont lues. Aucun fichier de code n’est exécuté.
      </p>
      <label className="field">
        <span>Manifeste ou archive · 24 Mo max.</span>
        <input
          type="file"
          accept=".json,.zip"
          disabled={busy}
          onChange={(e) => void read(e.target.files?.[0])}
        />
      </label>
      {raw && (
        <div className="one-report">
          <b>
            {String(raw.name || raw.id || 'Manifeste').slice(0, 100)} · {String(raw.version || '').slice(0, 24)}
          </b>
          <small>{source}</small>
          {Array.isArray(raw.instruments) && <p>{raw.instruments.length} instruments déclarés</p>}
          {report?.matches?.map((m: Item) => (
            <span key={m.id}>
              {m.matched ? <Check size={15} /> : <X size={15} />} {m.id} ·{' '}
              {m.matched ? 'Contrat compatible' : 'Contrat non résolu'}
            </span>
          ))}
          {report?.ok && (
            <>
              <p>
                {raw.author} · {raw.license} · {raw.permissions.join(', ')}
              </p>
              <details>
                <summary>Lire la notice et les réglages</summary>
                <pre>{JSON.stringify(raw, null, 2)}</pre>
              </details>
              <label className="one-tick">
                <input type="checkbox" checked={approved} onChange={(e) => setApproved(e.target.checked)} />
                J’ai vérifié la provenance et la licence de cette configuration.
              </label>
            </>
          )}
          {report?.errors?.map((e: string, i: number) => (
            <p role="alert" key={i} className="danger-text">
              {e}
            </p>
          ))}
        </div>
      )}
      {error && (
        <p className="danger-text" role="alert">
          {error}
        </p>
      )}
      <div className="one-actions">
        <button className="secondary" onClick={close}>
          Fermer
        </button>
        <button className="primary" onClick={() => void submit()} disabled={!report?.ok || busy || !approved}>
          {busy
            ? 'Vérification…'
            : report?.native
              ? 'Installer l’univers natif'
              : update
                ? 'Appliquer la mise à jour'
                : 'Enregistrer l’univers'}
        </button>
      </div>
    </Modal>
  )
}
export function UniverseCreator({
  ctx,
  close,
  first,
}: {
  ctx: StudioContext
  close: () => void
  first?: string
}) {
  const packs = universes(ctx.catalog, ctx.manager)
  const [selected, set] = useState<string[]>(first ? [first] : []),
    [name, rename] = useState(''),
    [error, err] = useState(''),
    [busy, start] = useState(false)
  const need = selected.filter((id) => !ctx.manager.installed[id])
  const tools = Array.from(
    new Set(
      packs
        .filter((u: Item) => selected.includes(u.id))
        .flatMap((u: Item) => u.instruments.map((x: Item) => x.id)),
    ),
  )
  async function create() {
    if (!name.trim()) {
      err('Un nom est requis.')
      return
    }
    start(true)
    try {
      for (const id of need) await ctx.manage('install', { id })
      await ctx.create({ action: 'from-universe', universes: selected, name: name.trim() })
      close()
    } catch (e) {
      err(notifyError(e))
    } finally {
      start(false)
    }
  }
  return (
    <Modal title="Créer à partir d’univers" kicker="Nouvelle composition" close={close} wide>
      <Field label="Nom du projet" value={name} set={rename} max={110} />
      <p>
        Choisissez jusqu’à huit configurations. Les instruments communs ne seront ajoutés qu’une fois, sans les
        contenus de démonstration.
      </p>
      <div className="one-pack-choices">
        {packs.map((m: Item) => (
          <button
            key={m.id}
            aria-pressed={selected.includes(m.id)}
            onClick={() => set((s) => (s.includes(m.id) ? s.filter((k) => k !== m.id) : [...s, m.id]))}
            disabled={!selected.includes(m.id) && selected.length >= 8}
          >
            <span>
              {m.name}
              <small>{m.instruments.length} instruments</small>
            </span>
            {selected.includes(m.id) ? <Check /> : <Plus />}
          </button>
        ))}
      </div>
      {selected.length > 0 && (
        <small className="muted">
          {tools.length} instruments distincts · {need.length} univers à installer
        </small>
      )}
      {error && (
        <p className="danger-text" role="alert">
          {error}
        </p>
      )}
      <button disabled={!selected.length || busy} className="primary" onClick={() => void create()}>
        {busy ? 'Création…' : need.length ? 'Installer et créer le projet' : 'Créer le projet'}{' '}
        <ArrowRight size={16} />
      </button>
    </Modal>
  )
}
export function ResourcePreview({ r }: { r: Resource }) {
  return (
    <div className={'one-resource-preview ' + r.kind + (r.tone ? ' tone-' + r.tone : '')}>
      {r.cover ? (
        <img src={mediaUrl(r.cover)} alt="" />
      ) : r.kind === 'design' ? (
        <b>Aa</b>
      ) : (
        <Glyph item={r} size={36} />
      )}
    </div>
  )
}
export function ProjectInstruments({ ctx, close }: { ctx: StudioContext; close: () => void }) {
  const [tool, pick] = useState<Resource | null>(null)
  if (tool) return <ResourceInfo ctx={ctx} close={close} r={tool} current />
  return (
    <Modal wide title="Instruments" kicker={ctx.site.content.name} close={close}>
      <p>Choisissez une capacité à installer ou à actualiser dans ce brouillon.</p>
      <div className="one-pack-choices">
        {resources(ctx)
          .filter((r) => r.kind === 'instrument' && r.ready)
          .map((r) => {
            const active = ctx.site.library?.instruments.find((x: Item) => x.id === r.id)
            return (
              <button key={r.id} onClick={() => pick(r)}>
                <span>
                  {r.name}
                  <small>
                    <StateTag value={resourceState(r, ctx.site.library, ctx.catalog.version)} /> ·{' '}
                    {active?.version || r.version}
                  </small>
                </span>
                <Glyph item={r} size={18} />
              </button>
            )
          })}
      </div>
    </Modal>
  )
}
export function ResourceInfo({
  ctx,
  r,
  close,
  current = false,
  projectId,
}: {
  ctx: StudioContext
  r: Resource
  close: () => void
  current?: boolean
  projectId?: string
}) {
  const [trying, start] = useState(false)
  if (trying)
    return (
      <TryProject
        ctx={ctx}
        r={r}
        initial={current ? ctx.current.id : projectId}
        close={close}
        back={() => start(false)}
      />
    )
  const tryAction = <TryButton onClick={() => start(true)} />
  if (r.kind === 'instrument')
    return (
      <InstrumentInfo
        r={r}
        ctx={ctx}
        close={close}
        current={current}
        projectId={projectId}
        tryAction={tryAction}
      >
        <ResourcePreview r={r} />
      </InstrumentInfo>
    )
  return <LibraryInfo ctx={ctx} r={r} close={close} projectId={projectId} tryAction={tryAction} />
}
function LibraryInfo({
  ctx,
  r,
  close,
  projectId,
  tryAction,
}: {
  ctx: StudioContext
  r: Resource
  close: () => void
  projectId?: string
  tryAction: React.ReactNode
}) {
  const [view, setView] = useState('info'),
    [error, err] = useState(''),
    [busy, setBusy] = useState(false)
  const active = ctx.rows.filter((row) => !row.archived)
  const [target, setTarget] = useState(
      projectId || active.find((row) => row.id === ctx.current.id)?.id || active[0]?.id || '',
    ),
    [name, setName] = useState('')
  const isPack = r.kind === 'universe',
    demo = r.kind === 'template'
  const tests: string[] = r.tests || []
  const toolNames = (refs: Item[]) =>
    refs.map((ref) => ctx.catalog.instruments.find((t) => t.id === ref.id)?.name || ref.id).join(' · ')
  const needed = isPack
    ? r.dependencies.map((d: Item) => d.id + ' ' + d.version)
    : [...new Set(['AIME ONE ' + (r.compatibility || '^1.0.0'), ...(r.requires || []), ...(r.schemas || [])])]
  const ready = r.ready !== false
  async function perform(action: string) {
    setBusy(true)
    err('')
    try {
      if (action === 'export') {
        const data = await api('/api/universes?export=' + encodeURIComponent(r.id))
        download(`${r.id}-${r.version}.json`, JSON.stringify(data, null, 2))
        return
      }
      if (action === 'install' || action === 'uninstall') {
        await ctx.manage(action, { id: r.id })
        ctx.notify(
          action === 'install'
            ? 'Univers installé dans la bibliothèque.'
            : 'Univers désinstallé. Vos projets sont conservés.',
        )
        close()
        return
      }
      if (action === 'apply') {
        if (!target) {
          if (!name.trim()) throw Error('Nommez le nouveau projet.')
          await ctx.create({ action: 'resource', name: name.trim(), kind: r.kind, resource: r.id })
        } else await ctx.command({ action: 'resource', kind: r.kind, resource: r.id }, target)
        ctx.notify('Ressource installée dans le brouillon.')
        close()
        return
      }
    } catch (e) {
      err(notifyError(e))
    } finally {
      setBusy(false)
    }
  }
  if (view === 'update') return <ImportPack ctx={ctx} update={r} close={close} />
  if (view === 'create') return <UniverseCreator ctx={ctx} first={r.id} close={close} />
  if (view === 'demo') return <ResourceDemo ctx={ctx} r={r} back={() => setView('info')} />
  const configured = ctx.manager.installed[r.id] === r.version
  return (
    <Modal title={r.name} kicker={kinds[r.kind] + '  /  v' + r.version} close={close} wide>
      {view === 'info' ? (
        <>
          <ResourcePreview r={r} />
          <Visibility privateOnly={!!r.external} />
          <p>{r.description}</p>
          <div className="one-actions">
            <DemoButton onClick={() => setView('demo')} />
            {tryAction}
          </div>
          <dl className="one-spec">
            <dt>Identifiant</dt>
            <dd>{r.id}</dd>
            <dt>Auteur</dt>
            <dd>{r.author}</dd>
            <dt>Licence</dt>
            <dd>
              {r.license} {r.external ? '' : '· démonstration'}
            </dd>
            <dt>Dépendances</dt>
            <dd>{needed.join(' · ')}</dd>
            <dt>Conditions</dt>
            <dd>
              {r.external
                ? r.notice
                : 'Usage de démonstration. Aucun droit commercial ni publication automatique.'}
            </dd>
            {!isPack && (
              <>
                <dt>Permissions</dt>
                <dd>
                  {demo
                    ? 'Créer un brouillon à partir des contenus visibles du modèle.'
                    : 'Appliquer le thème au brouillon sélectionné, sans accès aux fiches.'}
                </dd>
              </>
            )}
            {isPack && (
              <>
                <dt>Instruments</dt>
                <dd>{toolNames(r.instruments) || 'Aucun instrument imposé'}</dd>
                <dt>Pages</dt>
                <dd>{r.pages.map((p: Item) => p.name).join(' · ')}</dd>
                <dt>Permissions</dt>
                <dd>{r.permissions.join(' · ')}</dd>
              </>
            )}
            {r.contract && (
              <>
                <dt>Contrat</dt>
                <dd>
                  <code>{r.contract}</code>
                </dd>
              </>
            )}
            <dt>Tests associés</dt>
            <dd>
              {tests.map((k) => ctx.catalog.scenarios.find((s) => s.id === k)?.label || k).join(' · ') ||
                'Non testé'}
            </dd>
          </dl>
          <Contract ctx={ctx} r={r} />
          {isPack && (
            <details className="one-notice">
              <summary>Licence et contrat</summary>
              <pre>{r.notice}</pre>
              <p>
                {Object.keys(r.schemas).length} schémas · {r.relations.length} relations · {r.sections.length}{' '}
                compositions
              </p>
            </details>
          )}
          {isPack && (
            <div className="one-actions start">
              <button className="secondary" onClick={() => void perform('export')}>
                <Download size={15} />
                Exporter le manifeste
              </button>
              {r.external && (
                <button className="secondary" onClick={() => setView('update')}>
                  Mettre à jour
                </button>
              )}
              {configured && (
                <button className="secondary" onClick={() => setView('remove')}>
                  Désinstaller
                </button>
              )}
            </div>
          )}
          {!ready ? (
            <p className="muted">Réservé à une prochaine version. Aucun module exécutable disponible.</p>
          ) : (
            <div className="one-actions">
              {demo ? (
                <>
                  <button
                    className="secondary"
                    onClick={() => {
                      close()
                      void ctx.switchProject(r.id)
                    }}
                  >
                    Ouvrir le modèle
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      close()
                      ctx.pickModel(r.id)
                    }}
                  >
                    Utiliser ce modèle <ArrowRight size={16} />
                  </button>
                </>
              ) : isPack ? (
                <>
                  <button className="secondary" onClick={() => setView('create')}>
                    Créer un projet
                  </button>
                  {!configured ? (
                    <button className="primary" disabled={busy} onClick={() => void perform('install')}>
                      <PackagePlus size={16} />
                      Installer l’univers
                    </button>
                  ) : (
                    <button className="primary" onClick={() => setView('target')}>
                      Ajouter à un projet
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button className="secondary" onClick={close}>
                    Fermer
                  </button>
                  <button className="primary" onClick={() => setView('target')}>
                    <PackagePlus size={16} />
                    Installer dans un projet
                  </button>
                </>
              )}
            </div>
          )}
        </>
      ) : view === 'remove' ? (
        <>
          <p>
            Cette action ne supprime ni les projets ni leurs versions. La configuration pourra être réinstallée.
          </p>
          <button className="danger" onClick={() => void perform('uninstall')} disabled={busy}>
            <Trash2 size={14} />
            Confirmer la désinstallation
          </button>
        </>
      ) : (
        <>
          <label className="field">
            <span>Projet de destination</span>
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {active.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.name}
                </option>
              ))}
              <option value="">Nouveau projet vide</option>
            </select>
          </label>
          {!target && <Field label="Nom du projet" value={name} set={setName} max={105} />}
          <p>
            {target
              ? 'Une version de sauvegarde sera créée avant l’installation. Seul le brouillon sera modifié.'
              : 'Un nouveau brouillon indépendant sera créé.'}
          </p>
          <div className="one-actions">
            <button className="secondary" onClick={() => setView('info')}>
              Retour
            </button>
            <button className="primary" onClick={() => void perform('apply')} disabled={busy}>
              {busy ? 'Installation…' : 'Confirmer l’installation'}
            </button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="danger-text">
          {error}
        </p>
      )}
    </Modal>
  )
}
export function UniverseManager({ ctx }: { ctx: StudioContext }) {
  const selected = ctx.rows.filter((p) => !p.archived)
  const [projectId, target] = useState(
    () => selected.find((p) => p.id === ctx.current.id)?.id || selected[0]?.id || '',
  )
  const [status, filterState] = useState('all')
  const [visibility, show] = useState('all')
  const project = selected.find((p) => p.id === projectId)
  const all = resources(ctx)
  const [filter, set] = useState('all'),
    [q, search] = useState(''),
    [popup, pop] = useState(''),
    [chosen, pick] = useState<Resource | null>(() => {
      const params = new URLSearchParams(location.search)
      return ctx.panel === 'instruments'
        ? all.find((r) => r.kind === 'instrument' && r.id === params.get('instrument')) || null
        : null
    })
  const manager = ctx.panel === 'universes',
    market = ctx.panel === 'market'
  const tools = ctx.panel === 'instruments'
  const library = projectId === ctx.current.id && !ctx.current.model ? ctx.site.library : project?.library
  const state = (r: Resource) => {
    if (
      r.kind === 'template' &&
      project?.origin === r.id &&
      (r.id !== 'starter' || library?.universes?.some((u: Item) => u.id === r.universe))
    )
      return 'installed'
    if (r.kind === 'design' && project?.library?.tone === r.tone) return 'installed'
    return resourceState(r, library, ctx.catalog.version)
  }
  const category = (r: Resource) => r.category || r.kind
  const type = manager
    ? 'universe'
    : ctx.panel === 'templates'
      ? 'template'
      : ctx.panel === 'instruments'
        ? 'instrument'
        : filter
  const items = all.filter(
    (r) =>
      (type === 'all' || (market && type !== 'instrument' ? category(r) === type : r.kind === type)) &&
      (status === 'all' || state(r) === status) &&
      (visibility === 'all' || (visibility === 'private') === !!r.external) &&
      (!manager || filter !== 'installed' || r.installed) &&
      (!manager || filter !== 'external' || r.external) &&
      fold([r.name, r.id, r.description, r.author, kinds[category(r)]].join(' ')).includes(fold(q)),
  )
  const close = () => {
    pop('')
    pick(null)
  }
  return (
    <>
      <div className="one-heading">
        <div>
          <h1>
            {manager
              ? 'Universe Manager'
              : market
                ? 'AIME ONE Market'
                : type === 'instrument'
                  ? 'Instruments'
                  : 'Modèles'}
          </h1>
          <p>
            {manager
              ? 'Sélectionnez, combinez et gérez les univers de votre espace.'
              : market
                ? 'Essayez une capacité et ajoutez-la au brouillon de votre projet.'
                : type === 'instrument'
                  ? 'Des capacités réutilisables pour tous vos projets.'
                  : 'Commencez avec une composition existante.'}
          </p>
        </div>
        {manager && (
          <div className="one-actions">
            <button className="secondary" onClick={() => pop('import')}>
              <Upload size={16} />
              Importer un univers
            </button>
            <button className="primary" onClick={() => pop('pack')}>
              <Plus size={16} />
              Combiner des univers
            </button>
          </div>
        )}
        {market && (
          <div className="one-actions">
            <UnionButton onClick={() => pop('union')} />
            <button className="secondary" onClick={() => ctx.setPanel('universes')}>
              <Globe2 size={16} />
              Universe Manager
            </button>
          </div>
        )}
      </div>
      {market && (
        <div className="one-filter-line cap-categories">
          <div className="one-pills" aria-label="Catégories du Market">
            {Object.entries({ all: 'Tout', ...kinds })
              .filter(([k]) => k === 'all' || all.some((r) => category(r) === k))
              .map(([k, label]) => (
                <button key={k} aria-pressed={filter === k} onClick={() => set(k)}>
                  {label}
                </button>
              ))}
          </div>
        </div>
      )}
      <div className={market || tools ? 'cap-filters' : 'one-filter-line'}>
        {market || tools ? (
          <div className="one-actions">
            {selected.length > 0 && (
              <Choice
                label="Projet actif"
                value={projectId}
                options={Object.fromEntries(selected.map((p) => [p.id, 'Projet : ' + p.name]))}
                onChange={target}
              />
            )}
            <Choice
              label="Filtrer par état"
              value={status}
              options={{ all: 'Tous les états', ...states }}
              onChange={filterState}
            />
            {market && (
              <Choice
                label="Visibilité des créations"
                value={visibility}
                options={{
                  all: 'Toutes les créations',
                  public: 'Créations publiques',
                  private: 'Créations privées',
                }}
                onChange={show}
              />
            )}
          </div>
        ) : (
          <div className="one-pills">
            {Object.entries(
              manager ? { all: 'Tous les univers', installed: 'Installés', external: 'Externes' } : {},
            ).map(([k, l]) => (
              <button key={k} aria-pressed={k === filter} onClick={() => set(k)}>
                {l}
              </button>
            ))}
          </div>
        )}
        <label className="one-query">
          <Search size={16} />
          <input
            type="search"
            placeholder="Rechercher…"
            aria-label="Filtrer la bibliothèque"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {items.length ? (
        <div className="one-resources">
          {items.map((r) => (
            <button className="one-resource" key={r.kind + '-' + r.id} onClick={() => pick(r)}>
              <ResourcePreview r={r} />
              <div className="one-res-info">
                <div>
                  <strong>{r.name}</strong>
                  <ArrowUpRight size={18} />
                </div>
                <p>{r.description}</p>
                <div className="cap-card-foot">
                  <small>
                    {kinds[category(r)]} · {r.version}
                    {r.external ? ' · Privée' : ''}
                  </small>
                  {(market || tools) && <StateTag value={state(r)} />}
                  {manager && r.installed && <StateTag value="installed" />}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty">
          {filter === 'external'
            ? 'Aucun univers externe enregistré. Importez un manifeste pour vérifier ses contrats.'
            : 'Aucune ressource dans cette sélection.'}
        </div>
      )}
      {manager && (
        <>
          <div className="one-secondary-row">
            <div>
              <h3>Autres univers</h3>
              <p>Périmètres réservés, sans modèle opérationnel.</p>
            </div>
            <button className="secondary" onClick={() => pop('guide')}>
              <FileJson size={16} />
              Créer un manifeste
            </button>
          </div>
          <div className="one-future">
            {ctx.catalog.future.map((i) => (
              <span key={i.id}>{i.name}</span>
            ))}
          </div>
        </>
      )}
      {chosen && <ResourceInfo ctx={ctx} r={chosen} close={close} projectId={projectId} />}
      {popup === 'union' && <UnionContract close={close} />}
      {popup === 'import' && <ImportPack ctx={ctx} close={close} />}
      {popup === 'pack' && <UniverseCreator ctx={ctx} close={close} />}
      {popup === 'guide' && (
        <Modal title="Proposer un nouvel univers" kicker="Contrat déclaratif" close={close}>
          <p>
            Exportez un manifeste natif pour examiner sa structure. Choisissez un identifiant inédit, listez les
            instruments et leurs versions compatibles, puis précisez les schémas, relations et permissions
            nécessaires.
          </p>
          <p>
            Format : <code>{manifestFormat}</code>. Joignez la notice de votre licence. Les champs inconnus et
            les extensions exécutables sont refusés.
          </p>
          <p>
            Les versions supérieures doivent garder le même identifiant, auteur et régime de licence. Vos
            projets ne sont jamais mis à jour automatiquement.
          </p>
          <a className="secondary" href="/kit/universes.txt" target="_blank" rel="noreferrer">
            Documentation des contrats <ArrowUpRight size={15} />
          </a>
        </Modal>
      )}
    </>
  )
}
