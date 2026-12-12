import { useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Columns2,
  Database,
  Eye,
  Folder,
  Layers,
  LockKeyhole,
  PackagePlus,
  Plus,
  Redo2,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Undo2,
  UsersRound,
  X,
  FileText,
  Globe2,
} from 'lucide-react'
import { type StudioContext, type Item, type Project, type Site, notifyError, download } from '../studio'
import { fold, mediaUrl, entries, local, publicSite, text, title } from '../../lib/model.js'
import { configurePin, pinOf } from '../../lib/instruments.js'
import { resourceContract, checkedTrial, trialRecipe, families } from '../../lib/trial.js'
import { Field, Modal } from './Common'
import { Glyph, resources } from './UniverseManager'
import { Wordmark } from './OneHome'
import { Visitor } from '../viewer/Visitor'
import { Communication } from './Instruments'
import { FormDemo, TestDemo } from './Capabilities'
import './trial.css'

export type TrialState = {
  base: Project
  selected: string
  comparing: boolean
  unionPilot?: boolean
  focus: (id: string) => void
  add: (r: Item) => void
  compare: () => void
  exit: () => void
  commit: () => Promise<void>
}
export function Visibility({ privateOnly }: { privateOnly: boolean }) {
  const Icon = privateOnly ? LockKeyhole : Globe2
  return (
    <span className="trial-access">
      <Icon size={13} />
      {privateOnly ? 'Création privée' : 'Ressource publique'}
    </span>
  )
}
export function Contract({ ctx, r }: { ctx: StudioContext; r: Item }) {
  const spec = resourceContract(r, ctx.catalog)
  return (
    <details className="one-notice trial-contract">
      <summary>Documentation et versions</summary>
      <Visibility privateOnly={spec.visibility === 'private'} />
      <p>{spec.demonstration.hint}</p>
      <p>
        <strong>Version {spec.version}</strong> · AIME ONE {spec.compatibility} · {spec.contract}
      </p>
      <p>
        <strong>Schémas</strong> · {Object.keys(spec.schemas).join(', ') || 'Aucune collection requise'}
      </p>
      <p>
        <strong>Paramètres</strong> ·{' '}
        {Object.entries(spec.parameters)
          .map(([k, v]) => (v as Item)?.label || k)
          .join(' · ') || 'Hérités du projet'}
      </p>
      <p>
        {spec.procedures.install} {spec.procedures.update} {spec.procedures.uninstall}
      </p>
      <button
        className="secondary"
        onClick={() =>
          download('aime-' + spec.id + '-' + spec.version + '.json', JSON.stringify(spec, null, 2))
        }
      >
        <FileText size={15} />
        Télécharger le contrat
      </button>
    </details>
  )
}
export function TryButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="secondary trial-go" aria-label="Essayer +" onClick={onClick}>
      Essayer <b>+</b>
    </button>
  )
}
function targets(ctx: StudioContext) {
  return [
    ...ctx.rows
      .filter((r) => !r.archived)
      .map((r) => ({ id: r.id, name: r.name, detail: 'Projet privé', cover: r.cover })),
    ...ctx.catalog.examples.map((r) => ({ id: r.id, name: r.name, detail: 'Démonstrateur', cover: r.cover })),
    ...ctx.catalog.models.map((r) => ({
      id: r.id,
      name: r.name,
      detail: 'Modèle',
      cover: r.site.hero.frames[0]?.id,
    })),
  ]
}
export function TryProject({
  ctx,
  r,
  close,
  back,
  initial,
}: {
  ctx: StudioContext
  r: Item
  close: () => void
  back: () => void
  initial?: string
}) {
  const options = targets(ctx)
  const [choice, pick] = useState(
      initial ||
        ctx.catalog.examples.find(
          (x) => x.art === (r.id === 'playlist' ? 'vows' : r.demonstration?.source || 'ridge'),
        )?.id ||
        options[0].id,
    ),
    [busy, start] = useState(false),
    [error, fail] = useState('')
  const go = async () => {
    start(true)
    fail('')
    try {
      await ctx.beginTrial(r, choice)
      close()
    } catch (e) {
      fail(notifyError(e))
    } finally {
      start(false)
    }
  }
  return (
    <Modal title="Choisir un projet" kicker={'Essayer + · ' + r.name} close={back}>
      <p>
        {r.ready === false
          ? 'Aperçu limité au projet choisi. Ce module n’est pas installable et n’accorde aucun droit.'
          : ctx.trial
            ? 'La combinaison sera reprise sur ce projet. Les modifications de contenu de cet essai seront abandonnées.'
            : 'L’essai s’ouvre dans le Studio sur une copie temporaire. Le projet reste intact jusqu’à votre confirmation.'}
      </p>
      <div className="trial-targets nice-scroll" role="group" aria-label="Projet d’essai">
        {options.map((p) => (
          <button key={p.id} aria-pressed={choice === p.id} onClick={() => pick(p.id)}>
            {p.cover ? (
              <img alt="" src={mediaUrl(p.cover)} />
            ) : (
              <span>
                <Folder size={17} />
              </span>
            )}
            <div>
              <b>{p.name}</b>
              <small>{p.detail}</small>
            </div>
            {choice === p.id && <Check size={16} />}
          </button>
        ))}
      </div>
      {error && (
        <p className="danger-text" role="alert">
          {error}
        </p>
      )}
      <div className="one-actions">
        <button className="secondary" onClick={back} disabled={busy}>
          Retour
        </button>
        <button className="primary" onClick={() => void go()} disabled={busy}>
          {busy ? 'Ouverture…' : 'Ouvrir dans le Studio'}
          <ArrowRight size={15} />
        </button>
      </div>
    </Modal>
  )
}
export function trialSelection(ctx: StudioContext) {
  const t = ctx.trial!
  const refs: Item[] = ctx.site.trialSteps || []
  const list = resources(ctx)
  return (
    list.find((r) => r.id === t.selected && refs.some((s) => s.id === r.id)) ||
    list.find((r) => r.id === refs.at(-1)?.id)!
  )
}
export function TrialBar({ ctx, open }: { ctx: StudioContext; open: (s: string) => void }) {
  const t = ctx.trial!
  const before = ctx.store((s) => s.trail.length > 0)
  const after = ctx.store((s) => s.futureTrail.length > 0)
  return (
    <header className="studio-header trial-header">
      <div className="flex items-center min-w-0">
        <button className="brand one-link" aria-label="Quitter l’essai" onClick={() => open('discard')}>
          <Wordmark />
        </button>
        <div className="rule-v logo-rule" />
        <button className="project-pick" onClick={() => open('context')} title="Changer de projet">
          <span className="truncate">{t.base.draft.content.name}</span>
          <ChevronDown size={15} />
        </button>
        <span className="state-badge">
          <i />
          Essai
        </span>
      </div>
      <nav className="workspace-nav">
        <button
          className={ctx.panel === 'editor' && !t.comparing ? 'on' : ''}
          onClick={() => {
            ctx.setPanel('editor')
            if (t.comparing) t.compare()
          }}
        >
          <Layers />
          Éditeur
        </button>
        <button className={ctx.panel === 'collections' ? 'on' : ''} onClick={() => ctx.setPanel('collections')}>
          <Database />
          Collections
        </button>
        <button
          className={ctx.panel === 'editor' && t.comparing ? 'on' : ''}
          aria-pressed={t.comparing}
          onClick={() => {
            ctx.setPanel('editor')
            t.compare()
          }}
        >
          <Columns2 />
          Comparer
        </button>
      </nav>
      <div className="header-actions flex items-center justify-end">
        <button
          className="icon"
          aria-label="Annuler"
          title="Annuler"
          disabled={!before}
          onClick={() => ctx.history(false)}
        >
          <Undo2 />
        </button>
        <button
          className="icon"
          aria-label="Rétablir"
          title="Rétablir"
          disabled={!after}
          onClick={() => ctx.history(true)}
        >
          <Redo2 />
        </button>
        <div className="rule-v history-rule" />
        <button aria-label="Quitter" className="subtle" onClick={() => open('discard')}>
          <X size={15} />
          <span>Quitter</span>
        </button>
        {trialSelection(ctx).ready !== false && (
          <button className="primary publish" onClick={() => open('review')}>
            <Check size={16} />
            {t.unionPilot ? 'Proposer à UNION' : 'Valider'}
          </button>
        )}
      </div>
    </header>
  )
}
export function TrialTools({ ctx, open }: { ctx: StudioContext; open: (v: string) => void }) {
  const t = ctx.trial!,
    active = trialSelection(ctx)
  const data = resources(ctx)
  const steps: Item[] = ctx.site.trialSteps
  return (
    <div className="prop-scroll nice-scroll trial-tools">
      <div className="rail-section">
        <div className="rail-head">
          <h2>Combinaison</h2>
          <small>{steps.length}</small>
        </div>
        {steps.map((s) => {
          const r = data.find((x) => x.id === s.id)!
          return (
            <button
              key={s.id}
              className={'menu-line ' + (r.id === active.id ? 'chosen' : '')}
              onClick={() => t.focus(r.id)}
            >
              <Glyph item={r} size={16} />
              <span>{r.name}</span>
              <ChevronRight size={14} />
            </button>
          )
        })}
        {active.ready !== false && (
          <button className="secondary trial-combine" onClick={() => open('library')}>
            <Plus size={15} />
            Combiner
          </button>
        )}
      </div>
      <div className="prop-group">
        <summary>
          <SlidersHorizontal size={15} />
          Paramètres
        </summary>
        <div className="group-inner">
          <p className="muted">{active.demonstration?.hint || active.description}</p>
          {Object.entries((active.parameters || {}) as Record<string, Item>).map(([key, v]) => (
            <label className="field" key={key}>
              <span>{v.label}</span>
              <select
                value={pinOf(ctx.site, active.id)?.settings?.[key] ?? v.initial}
                onChange={(e) => {
                  const value = e.target.value
                  ctx.edit((s) => {
                    configurePin(s, active, { [key]: value })
                  })
                  if (key === 'language') ctx.setLang(value as any)
                }}
              >
                {Object.entries(v.choices).map(([k, l]) => (
                  <option key={k} value={k}>
                    {String(l)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          {active.id === 'playlist' && (
            <button className="primary" onClick={() => ctx.simulatePlaylist(t.base.id)}>
              <UsersRound size={15} />
              Multi-acteurs
            </button>
          )}
          {active.id === 'communication' && (
            <button className="secondary" onClick={() => ctx.setPanel('communications')}>
              Créer un support
            </button>
          )}
          {active.ready === false ? (
            <p className="muted">Démonstration uniquement. Aucune installation ni autorisation.</p>
          ) : (
            !Object.keys(active.parameters || {}).length && (
              <p className="muted">Personnalisez la structure et l’apparence ou ajustez les données dans ME.</p>
            )
          )}
          <button className="secondary" onClick={() => open('reference')}>
            <FileText size={15} />
            Fiche technique
          </button>
        </div>
      </div>
      <div className="trial-note">
        <ShieldCheck size={16} />
        Essai temporaire, sans enregistrement automatique.
      </div>
    </div>
  )
}
export function TrialContext({ ctx, open }: { ctx: StudioContext; open: (v: string) => void }) {
  const t = ctx.trial!,
    active = trialSelection(ctx)
  const { schemas } = ctx.catalog
  const preferred =
    active.id === 'cartography'
      ? 'places'
      : active.id === 'documents'
        ? 'documents'
        : active.bindings?.find((s: Item) => s.required)?.id || 'events'
  const [collection, pick] = useState<string>(preferred),
    [id, choose] = useState('')
  const list: Item[] = ctx.site.content[collection].filter((i: Item) => !i.archived && !i._private)
  const item = list.find((i) => i.id === id) || list[0],
    key = schemas[collection].titleKey
  return (
    <div className="prop-scroll nice-scroll trial-context">
      <div className="prop-group">
        <summary>Projet d’essai</summary>
        <div className="group-inner">
          <button className="trial-project" onClick={() => open('context')}>
            <Folder size={16} />
            <span>{t.base.draft.content.name}</span>
            <ChevronDown size={14} />
          </button>
          <Field
            label="Nom du site"
            value={ctx.site.content.name}
            set={(v) => ctx.edit((s) => (s.content.name = v))}
            max={140}
          />
          <small>
            {t.base.model ? 'Original protégé · Copie à l’installation' : 'Projet privé · Original préservé'}
          </small>
        </div>
      </div>
      <div className="prop-group">
        <summary>Profils et collections</summary>
        <div className="group-inner">
          <label className="field">
            <span>Collection</span>
            <select
              value={collection}
              onChange={(e) => {
                pick(e.target.value)
                choose('')
              }}
            >
              {Object.entries(schemas).map(([k, s]) => (
                <option key={k} value={k}>
                  {s.label[0]}
                </option>
              ))}
            </select>
          </label>
          {item ? (
            <>
              <label className="field">
                <span>Fiche source</span>
                <select value={item.id} onChange={(e) => choose(e.target.value)}>
                  {list.map((row) => (
                    <option key={row.id} value={row.id}>
                      {title(row, ctx.lang)}
                    </option>
                  ))}
                </select>
              </label>
              <Field
                label={key === 'title' ? 'Titre de la fiche' : 'Nom de la fiche'}
                value={text(item[key], ctx.lang)}
                set={(v) =>
                  ctx.edit((s) => {
                    const row = s.content[collection].find((x: Item) => x.id === item.id)
                    row[key] = local(row[key], ctx.lang, v)
                  })
                }
              />
              {collection === 'events' && (
                <Field
                  label="Date de l’événement"
                  type="date"
                  value={item.date}
                  set={(v) => ctx.edit((s) => (s.content.events.find((x: Item) => x.id === item.id).date = v))}
                />
              )}
            </>
          ) : (
            <p className="muted">Aucune fiche visible dans cette collection.</p>
          )}
          <button className="secondary" onClick={() => ctx.setPanel('collections')}>
            <Database size={15} />
            Modifier les fiches
          </button>
        </div>
      </div>
      <div className="trial-note">
        <LockKeyhole size={15} />
        Contexte AIME ONE · UNION non connecté
      </div>
    </div>
  )
}
export function TrialPreview({ ctx, site }: { ctx: StudioContext; site: Site }) {
  const active = trialSelection(ctx)
  if (active.id === 'communication')
    return (
      <div className="cap-preview trial-inline">
        <Communication
          ctx={{ ...ctx, current: { ...ctx.current, model: true, published: null } }}
          site={site}
        />
      </div>
    )
  if (active.ready === false)
    return (
      <div className="trial-disabled">
        <h3>
          {active.name} · {site.content.name}
        </h3>
        {active.id === 'form' ? <FormDemo /> : <TestDemo ctx={ctx} />}
      </div>
    )
  return null
}
export function Comparison({
  ctx,
  site,
  device,
  zoom,
}: {
  ctx: StudioContext
  site: Site
  device: string
  zoom: number
}) {
  const original = publicSite(ctx.trial!.base.draft, ctx.catalog.schemas)
  function render(source: Site, label: string) {
    const page = source.pages.find((p: Item) => p.id === ctx.page)
    return (
      <section>
        <header>
          <b>{label}</b>
          <span>
            {source.pages.length} pages · {entries(source).length} fiches
          </span>
        </header>
        <div className={'trial-scroll nice-scroll ' + device}>
          <div style={{ zoom }}>
            {source === site && <TrialPreview ctx={ctx} site={source} />}
            {!page && <p className="trial-missing">Page absente de cette version · Accueil affiché</p>}
            <Visitor
              key={
                ctx.page +
                '-' +
                source.style.program +
                '-' +
                source.style.tone +
                JSON.stringify(source.library.instruments)
              }
              initialLang={ctx.lang}
              initialPage={page?.id || 'accueil'}
              site={source}
            />
          </div>
        </div>
      </section>
    )
  }
  return (
    <div className="trial-compare">
      {render(original, 'Original')}
      {render(site, 'Essai')}
    </div>
  )
}
export function TrialModal({
  ctx,
  which,
  close,
  focus,
}: {
  ctx: StudioContext
  which: string
  close: () => void
  focus: () => void
}) {
  const t = ctx.trial!,
    active = trialSelection(ctx),
    all = resources(ctx),
    steps: Item[] = trialRecipe(ctx.site)
  const [q, search] = useState(''),
    [busy, start] = useState(false),
    [approved, allow] = useState(false),
    [error, fail] = useState('')
  if (which === 'context')
    return <TryProject ctx={ctx} r={active} close={close} back={close} initial={t.base.id} />
  if (which === 'reference')
    return (
      <Modal title={active.name} kicker={'Ressource · v' + active.version} close={close}>
        <p>{active.description}</p>
        <p>
          {active.author} · {active.license}
        </p>
        <Contract ctx={ctx} r={active} />
        <button className="secondary" onClick={close}>
          Retour à l’essai
        </button>
      </Modal>
    )
  if (which === 'discard')
    return (
      <Modal title="Quitter l’essai ?" close={close}>
        <p>Vos modifications temporaires seront abandonnées. Le projet original n’a pas été modifié.</p>
        <div className="one-actions">
          <button className="secondary" onClick={close}>
            Continuer l’essai
          </button>
          <button className="danger" onClick={t.exit}>
            Quitter sans installer
          </button>
        </div>
      </Modal>
    )
  if (which === 'library') {
    const choices = all.filter(
      (r) => r.ready !== false && fold(r.name + ' ' + r.description + ' ' + r.id).includes(fold(q)),
    )
    return (
      <Modal title="Combiner des ressources" kicker="AI · Bibliothèque" close={close}>
        <label className="one-query">
          <Search size={16} />
          <input
            type="search"
            value={q}
            placeholder="Rechercher une ressource…"
            aria-label="Rechercher une ressource"
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="trial-targets nice-scroll">
          {choices.map((r) => {
            const exists = steps.some((s) => s.id === r.id)
            return (
              <button
                key={r.id}
                onClick={() => {
                  try {
                    if (exists) t.focus(r.id)
                    else t.add(r)
                    close()
                    focus()
                  } catch (e) {
                    fail(notifyError(e))
                  }
                }}
              >
                <span>
                  <Glyph item={r} size={16} />
                </span>
                <div>
                  <b>{r.name}</b>
                  <small>
                    {families[(r.category || r.kind) as keyof typeof families]} · v{r.version}
                  </small>
                </div>
                {exists ? <Check size={15} /> : <Plus size={16} />}
              </button>
            )
          })}
          {!choices.length && <p>Aucune ressource compatible.</p>}
        </div>
        {error && (
          <p className="danger-text" role="alert">
            {error}
          </p>
        )}
      </Modal>
    )
  }
  let issue = ''
  try {
    checkedTrial(t.base.draft, { steps, site: ctx.site, approved: true }, ctx.catalog, ctx.manager)
  } catch (e) {
    issue = notifyError(e)
  }
  const save = async () => {
    start(true)
    try {
      await t.commit()
    } catch (e) {
      fail(notifyError(e))
      start(false)
    }
  }
  const items = steps.map((s) => all.find((r) => r.id === s.id)!)
  return (
    <Modal title="Valider l’essai" kicker={t.base.draft.content.name} close={() => !busy && close()}>
      <p>
        {t.unionPilot
          ? 'Seules la référence publique et la version de cet instrument seront renvoyées à UNION. Aucun contenu ou réglage de l’essai ne sera enregistré ou installé.'
          : t.base.model
          ? 'L’installation créera une copie privée. Le démonstrateur restera intact.'
          : 'Le brouillon sélectionné sera remplacé par cet essai. Une version de sauvegarde sera conservée. La publication ne changera pas.'}
      </p>
      <div className="trial-summary">
        {items.map((r) => (
          <div key={r.id}>
            <Glyph item={r} size={16} />
            <b>{r.name}</b>
            <small>v{r.version}</small>
          </div>
        ))}
      </div>
      {issue ? (
        <p className="danger-text" role="alert">
          {issue}
        </p>
      ) : (
        <>
          <p className="trial-ok">
            <ShieldCheck size={16} />
            Structure, paramètres et dépendances vérifiés.
          </p>
          <details className="one-notice">
            <summary>Dépendances et permissions</summary>
            {items.map((r) => {
              const contract = resourceContract(r, ctx.catalog)
              return (
                <p key={r.id}>
                  <strong>{r.name}</strong> · {contract.dependencies.map((v: Item) => v.id).join(', ')}
                  <br />
                  {contract.permissions.join(' · ')}
                </p>
              )
            })}
          </details>
          <label className="one-tick">
            <input type="checkbox" checked={approved} onChange={(e) => allow(e.target.checked)} />
            {t.unionPilot ? 'Je confirme l’envoi de la référence publique à UNION, sans installation.' : 'J’autorise l’installation de cette combinaison et des modifications de l’essai sur ce projet uniquement.'}
          </label>
        </>
      )}
      {error && (
        <p className="danger-text" role="alert">
          {error}
        </p>
      )}
      <div className="one-actions">
        <button disabled={busy} className="secondary" onClick={close}>
          Retour à l’essai
        </button>
        <button disabled={busy || !approved || !!issue} onClick={() => void save()} className="primary">
          <PackagePlus size={16} />
          {t.unionPilot ? (busy ? 'Retour…' : 'Envoyer la proposition') : (busy ? 'Installation…' : 'Confirmer l’installation')}
        </button>
      </div>
    </Modal>
  )
}
export function TrialFoot({ ctx, open }: { ctx: StudioContext; open: (s: string) => void }) {
  return (
    <div className="stage-foot trial-foot">
      <span>
        <Eye size={15} />
        {trialSelection(ctx).name} · Essai isolé
      </span>
      {trialSelection(ctx).ready === false ? (
        <button onClick={() => open('discard')}>
          Quitter l’essai <X size={15} />
        </button>
      ) : (
        <button onClick={() => open('review')}>
          Valider l’essai <ArrowRight size={14} />
        </button>
      )}
    </div>
  )
}
