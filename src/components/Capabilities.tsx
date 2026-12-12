import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CirclePlay,
  Download,
  History,
  PackagePlus,
  Settings2,
  ShieldCheck,
  Trash2,
  Unplug,
} from 'lucide-react'
import { instrumentTypes, states, resourceState, dependents } from '../../lib/instruments.js'
import { publicSite, text } from '../../lib/model.js'
import { createProjectFromUniverse, installUniverse } from '../../lib/universes.js'
import { api, download, notifyError, type Item, type Site, type StudioContext } from '../studio'
import { Visitor } from '../viewer/Visitor'
import { Communication } from './Instruments'
import { Field, Modal, Spinner } from './Common'
import './capabilities.css'
import { Portfolio } from './Playlist'
import { Contract, Visibility } from './Trial'

export const stateName = (value: string) => states[value as keyof typeof states]
export function StateTag({ value }: { value: string }) {
  return (
    <span className={'cap-state ' + value}>
      {value === 'installed' && <Check size={13} />}
      {stateName(value)}
    </span>
  )
}
export function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Record<string, string>
  onChange: (val: string) => void
}) {
  return (
    <label className="one-select cap-choice">
      <span>{options[value] || label}</span>
      <ChevronDown size={14} />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([k, v]) => (
          <option value={k} key={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )
}
export function FormDemo() {
  const [answer, set] = useState('')
  return (
    <div className="stack">
      <Field label="Titre de la demande · exemple" value={answer} max={60} set={set} />
      <p role="status">
        {answer.trim().length >= 3
          ? 'Champ valide. Aucune transmission.'
          : 'Saisissez au moins trois caractères.'}
      </p>
    </div>
  )
}
export function TestDemo({ ctx }: { ctx: StudioContext }) {
  const [q, set] = useState('')
  return (
    <>
      <Field label="Rechercher un scénario" value={q} set={set} />
      <div className="cap-test-list">
        {ctx.catalog.scenarios
          .filter((s) => s.label.toLowerCase().includes(q.toLowerCase()))
          .map((s) => (
            <p key={s.id}>{s.label}</p>
          ))}
      </div>
    </>
  )
}
// The sandbox only uses published demonstration assets from the approved catalogue. No workspace draft.
export function ResourceDemo({ ctx, r, back }: { ctx: StudioContext; r: Item; back: () => void }) {
  const [lang, language] = useState<'fr' | 'nl' | 'en'>('fr'),
    [name, rename] = useState<string | null>(null),
    [kind, select] = useState('events')
  const data = useMemo(() => {
    const chosen = ctx.catalog.examples.find((m) => m.art === (r.demonstration?.source || 'ridge'))!
    let s: Site = chosen.site
    if (r.kind === 'template') s = r.site
    if (r.kind === 'universe') {
      const example = ctx.catalog.examples.find((x) => x.universe === r.id)
      if (example) s = example.site
      else
        s = createProjectFromUniverse(
          installUniverse(ctx.manager, r.id, ctx.catalog),
          [r.id],
          r.name,
          ctx.catalog,
        )
    }
    s = publicSite(s, ctx.catalog.schemas)
    if (r.kind === 'design') s.style.tone = r.tone
    let page = 'accueil'
    if (r.kind === 'instrument') {
      s.style.footer = false
      if (!['accessibility', 'multilingual', 'communication'].includes(r.id)) {
        s.style.nav = false
        s.hero.visible = false
        s.sections = []
        if (r.view || r.id === 'causality') {
          page = 'programmation'
          s.style.program = r.view || 'liste'
          if (name !== null && s.content.events[0]) s.content.events[0].title = name
        } else if (r.page) page = r.page
        else if (r.id === 'collections') page = 'collection:' + kind
        else if (r.block)
          s.sections = [{ id: 'demo', kind: r.block, name: r.name, page: 'accueil', visible: true, limit: 5 }]
        if (page !== 'accueil' && !s.pages.some((x: Item) => x.id === page))
          s.pages.push({ id: page, name: r.name, visible: true })
      }
    }
    return { site: s, page }
  }, [r, ctx.catalog, ctx.manager, kind, name])
  const tool = r.kind === 'instrument' ? r.id : ''
  return (
    <Modal title={r.name} kicker="Démonstration interactive" close={back} wide>
      <p>
        {r.demonstration?.hint || 'Explorez la composition et ses pages.'} Les essais ne modifient pas vos
        projets.
      </p>
      {tool === 'causality' && (
        <Field
          label="Titre source"
          value={name ?? text(data.site.content.events[0]?.title)}
          set={rename}
          max={70}
        />
      )}
      {tool === 'collections' && (
        <label className="field">
          <span>Collection</span>
          <select value={kind} onChange={(e) => select(e.target.value)}>
            {Object.entries(ctx.catalog.schemas).map(([k, v]) => (
              <option value={k} key={k}>
                {v.label[0]}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="cap-preview" data-demo={r.id}>
        {tool === 'form' ? (
          <FormDemo />
        ) : tool === 'admin' ? (
          <TestDemo ctx={ctx} />
        ) : tool === 'communication' ? (
          <Communication
            ctx={{
              ...ctx,
              current: { ...ctx.current, model: true, published: null },
              dirty: false,
              lang: 'fr',
            }}
            site={data.site}
          />
        ) : (
          <Visitor
            key={kind}
            site={data.site}
            initialPage={data.page}
            lang={lang}
            setLang={language}
            offline={tool === 'cartography'}
          />
        )}
      </div>
      <div className="one-actions">
        <button className="secondary" onClick={back}>
          <ArrowLeft size={15} />
          Retour à la fiche
        </button>
      </div>
    </Modal>
  )
}
export function DemoButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="secondary" onClick={onClick}>
      <CirclePlay size={16} />
      Démonstration
    </button>
  )
}
function accessText(tool: Item) {
  if (tool.id === 'playlist')
    return 'Installation explicite dans le brouillon. Les rôles, les suggestions et le journal restent dans la simulation locale.'
  return tool.channel === 'system'
    ? 'Administration de l’espace, non transférable.'
    : tool.channel === 'development'
      ? 'Aucune autorisation accordée.'
      : 'Modification de la composition du brouillon. ' +
        (tool.bindings.length ? 'Lecture des fiches visibles uniquement. ' : 'Aucune lecture de collection. ') +
        (tool.id === 'cartography' ? 'Les fonds en ligne contactent les fournisseurs de tuiles.' : '')
}
function fields(tool: Item, spec: Item) {
  return Object.keys(spec).length
    ? Object.values(spec)
        .map((k: any) => k.label)
        .join(' · ')
    : tool.block
      ? 'Position et apparence de la section dans l’éditeur.'
      : tool.view
        ? 'Vue initiale du programme.'
        : 'Réglages hérités du projet.'
}
function Descriptor({ ctx, r }: { ctx: StudioContext; r: Item }) {
  const spec: Item = r.parameters
  return (
    <div className="cap-descriptor">
      <dl className="one-spec">
        <dt>Identifiant</dt>
        <dd>
          <code>{r.id}</code>
        </dd>
        <dt>Auteur</dt>
        <dd>{r.author}</dd>
        <dt>Licence</dt>
        <dd>
          {r.license} · {r.conditions}
        </dd>
        <dt>Compatibilité</dt>
        <dd>
          AIME ONE {r.compatibility} · <code>{r.contract}</code>
        </dd>
        <dt>Dépendances</dt>
        <dd>{r.dependencies.map((d: Item) => d.id + ' ' + d.version).join(' · ')}</dd>
        <dt>Permissions</dt>
        <dd>{accessText(r)}</dd>
        <dt>Données</dt>
        <dd>
          {r.id === 'playlist'
            ? 'Une collection musicale fictive et ses relations (acteur, moment, historique).'
            : r.bindings.map((b: Item) => b.label).join(', ') || 'Aucune collection'}
        </dd>
        <dt>Paramètres</dt>
        <dd>{fields(r, spec)}</dd>
        <dt>Tests associés</dt>
        <dd>
          {r.tests.map((k: string) => ctx.catalog.scenarios.find((s) => s.id === k)?.label || k).join(' · ') ||
            'Pas de test disponible.'}
        </dd>
      </dl>
      <details className="one-notice">
        <summary>Schémas et procédures</summary>
        {r.bindings.map((b: Item) => (
          <p key={b.id}>
            <strong>{b.label}</strong> · {b.required ? 'Requis' : 'Facultatif'} · {b.fields.join(', ')}
          </p>
        ))}
        <p>
          <strong>Installation</strong> · {r.procedures.install}
        </p>
        <p>
          <strong>Mise à jour</strong> · {r.procedures.update}
        </p>
        <p>
          <strong>Désinstallation</strong> · {r.procedures.uninstall}
        </p>
        <button
          className="secondary"
          onClick={() => download('aime-' + r.id + '-' + r.version + '.json', JSON.stringify(r, null, 2))}
        >
          <Download size={15} />
          Contrat JSON
        </button>
      </details>
    </div>
  )
}
export function InstrumentInfo({
  r,
  ctx,
  current = false,
  projectId,
  close,
  children,
  tryAction,
}: {
  r: Item
  ctx: StudioContext
  current?: boolean
  projectId?: string
  close: () => void
  children: ReactNode
  tryAction: ReactNode
}) {
  const [mode, setMode] = useState(() => {
      const q = new URLSearchParams(location.search)
      return q.get('instrument') === r.id && q.get('demo') === '1' ? 'demo' : 'info'
    }),
    [err, fail] = useState(''),
    [busy, start] = useState(false),
    [approved, consent] = useState(false)
  const active = ctx.rows.filter((p) => !p.archived)
  const [target, setTarget] = useState(
    current
      ? ctx.current.id
      : projectId || active.find((x) => x.id === ctx.current.id)?.id || active[0]?.id || '',
  )
  const project = active.find((p) => p.id === target)
  const live = (current || ctx.current.id === target) && !ctx.current.model ? ctx.current : undefined
  const library = current ? ctx.site.library : live?.draft.library || project?.library
  const pin = library?.instruments?.find((p: Item) => p.id === r.id)
  const state = resourceState(r, library, ctx.catalog.version)
  const blockers = dependents(ctx.catalog, library, r.id)
  const [params, setParams] = useState<Item>({}),
    [name, rename] = useState('')
  const remove = mode === 'uninstall',
    title = state === 'update' ? 'Mettre à jour' : state === 'installed' ? 'Configurer' : 'Installer'
  const id = target || 'new'
  const controls: Record<string, Item> = r.parameters
  const config = Object.fromEntries(
    Object.entries(controls).map(([k, v]) => [k, params[k] ?? pin?.settings?.[k] ?? v.initial]),
  )
  const reset = (next: string) => {
    consent(false)
    fail('')
    setMode(next)
  }
  const isModel = current && ctx.current.model
  const who = isModel ? ctx.site.content.name : project?.name
  async function execute() {
    if (!approved || busy) return
    start(true)
    fail('')
    const operation = remove ? 'uninstall' : state === 'update' ? 'update' : pin ? 'configure' : 'install'
    const payload = {
      kind: 'instrument',
      resource: r.id,
      operation,
      targetVersion: r.version,
      settings: remove ? {} : config,
      approved: true,
    }
    try {
      if (!current && !target) {
        if (!name.trim()) throw Error('Nommez le nouveau projet.')
        await ctx.create({ ...payload, action: 'resource', name: name.trim() })
      } else
        await ctx.command(
          { ...payload, action: 'instrument', expectedPin: pin?.version || null },
          current ? undefined : target,
        )
      ctx.notify(
        remove
          ? 'Instrument retiré du brouillon. Données conservées.'
          : r.name + ' · ' + (operation === 'install' ? 'Installation terminée' : 'Brouillon mis à jour'),
      )
      close()
    } catch (e) {
      fail(notifyError(e))
    } finally {
      start(false)
    }
  }
  if (mode === 'demo') return <ResourceDemo r={r} ctx={ctx} back={() => reset('info')} />
  return (
    <Modal
      wide
      title={r.name}
      kicker={instrumentTypes[r.instrumentType as keyof typeof instrumentTypes] + ' / v' + r.version}
      close={() => {
        if (!busy) close()
      }}
    >
      {mode === 'info' ? (
        <>
          <div className="cap-lead">
            {children}
            <div>
              <StateTag value={state} />
              <Visibility privateOnly={false} />
              <p>{r.description}</p>
              {pin && (
                <small>
                  v{pin.version} · {who}
                </small>
              )}
            </div>
          </div>
          <div className="one-actions start cap-start">
            <DemoButton
              onClick={() => {
                if (r.id === 'playlist') {
                  close()
                  ctx.simulatePlaylist(current ? ctx.current.id : pin ? target : undefined)
                } else reset('demo')
              }}
            />
            {tryAction}
            {r.channel === 'system' ? (
              <button
                className="primary"
                onClick={() => {
                  close()
                  ctx.setPanel('health')
                }}
              >
                Ouvrir l’administration
              </button>
            ) : r.ready && state !== 'incompatible' ? (
              <button className="primary" onClick={() => reset('setup')}>
                {pin ? <Settings2 size={16} /> : <PackagePlus size={16} />}
                {pin ? title : current ? 'Installer dans ce projet' : 'Installer dans un projet'}
              </button>
            ) : null}
            {r.ready && pin && (
              <button className="danger" onClick={() => reset('uninstall')}>
                <Trash2 size={15} />
                Désinstaller
              </button>
            )}
          </div>
          {r.portfolio && (
            <details className="one-notice">
              <summary>Portfolio vivant · Fiche de recherche</summary>
              <Portfolio r={r} />
            </details>
          )}
          <Descriptor ctx={ctx} r={r} />
          <Contract ctx={ctx} r={r} />
          {pin && !isModel && (
            <button
              className="secondary"
              onClick={() => {
                close()
                void ctx.switchProject(target, 'versions')
              }}
            >
              <History size={16} />
              Versions et restauration
            </button>
          )}
        </>
      ) : (
        <>
          {!current && !remove ? (
            <label className="field">
              <span>Projet de destination</span>
              <select
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value)
                  setParams({})
                  consent(false)
                  fail('')
                }}
              >
                {active.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>
                ))}
                <option value="">Nouveau projet AIME ONE</option>
              </select>
            </label>
          ) : (
            <p>
              Projet : <strong>{who}</strong>
            </p>
          )}
          {id === 'new' && !current && (
            <Field
              label="Nom du projet"
              value={name}
              set={(v) => {
                consent(false)
                rename(v)
              }}
              max={110}
            />
          )}
          {isModel && (
            <p>Cette démonstration est protégée. Une copie AIME ONE sera créée avant la modification.</p>
          )}
          {remove ? (
            <>
              <p>{r.procedures.uninstall}</p>
              {blockers.length > 0 && (
                <p className="danger-text" role="alert">
                  Retirez d’abord les instruments dépendants : {blockers.join(', ')}.
                </p>
              )}
            </>
          ) : (
            <>
              <p>
                {state === 'update'
                  ? `v${pin.version} → v${r.version}. ${r.procedures.update}`
                  : r.procedures.install}
              </p>
              {Object.entries(controls).map(([key, v]) => (
                <label key={key} className="field">
                  <span>{v.label}</span>
                  <select
                    value={config[key]}
                    onChange={(e) => {
                      consent(false)
                      setParams({ ...params, [key]: e.target.value })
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
              <div className="cap-permissions">
                <ShieldCheck size={20} />
                <div>
                  <b>Accès limité à ce projet</b>
                  <p>{accessText(r)}</p>
                  {r.bindings.length > 0 && <p>Sources : {r.bindings.map((b: Item) => b.label).join(', ')}.</p>}
                  {r.requires.length > 0 && (
                    <p>
                      Dépendances :{' '}
                      {r.requires
                        .map((k: string) => ctx.catalog.instruments.find((t) => t.id === k)?.name)
                        .join(', ')}
                      .
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
          {target && <p>Une version de sauvegarde sera créée. La publication actuelle ne sera pas modifiée.</p>}
          <label className="one-tick">
            <input type="checkbox" checked={approved} onChange={(e) => consent(e.target.checked)} />
            J’autorise{' '}
            {remove
              ? 'le retrait de cet instrument'
              : id === 'new'
                ? 'la création et l’installation'
                : 'cette modification'}{' '}
            pour ce projet uniquement.
          </label>
          <div className="one-actions">
            <button className="secondary" disabled={busy} onClick={() => reset('info')}>
              Retour
            </button>
            <button
              className={remove ? 'danger' : 'primary'}
              disabled={
                busy ||
                !approved ||
                (id === 'new' && !name.trim()) ||
                (remove && blockers.length > 0) ||
                (!remove && state === 'incompatible')
              }
              onClick={() => void execute()}
            >
              {busy
                ? 'Opération en cours…'
                : remove
                  ? 'Confirmer la désinstallation'
                  : id === 'new'
                    ? 'Créer et installer'
                    : state === 'update'
                      ? 'Confirmer la mise à jour'
                      : pin
                        ? 'Enregistrer les réglages'
                        : 'Confirmer l’installation'}
            </button>
          </div>
        </>
      )}
      {err && (
        <p role="alert" className="danger-text">
          {err}
        </p>
      )}
    </Modal>
  )
}
function Preflight({ contract }: { contract: Item }) {
  const [types, choose] = useState<string[]>([])
  const [result, report] = useState<Item | null>(null)
  const [busy, start] = useState(false),
    [error, fail] = useState('')
  async function check() {
    start(true)
    fail('')
    try {
      report(await api('/api/union?schemas=' + encodeURIComponent(types.join(','))))
    } catch (e) {
      fail(notifyError(e))
    } finally {
      start(false)
    }
  }
  return (
    <details className="one-notice">
      <summary>Vérifier la compatibilité des schémas</summary>
      <div className="cap-preflight">
        <p>
          Choisissez les schémas disponibles pour ce test. Seuls leurs noms sont envoyés. Ce contrôle n’accorde
          aucun accès.
        </p>
        <div className="one-actions">
          {contract.schemas.map((s: Item) => (
            <label className="one-tick" key={s.id}>
              <input
                type="checkbox"
                disabled={busy}
                checked={types.includes(s.id)}
                onChange={() => {
                  choose((t) => (t.includes(s.id) ? t.filter((k) => k !== s.id) : [...t, s.id]))
                  report(null)
                }}
              />
              {s.name}
            </label>
          ))}
        </div>
        <button className="secondary" disabled={busy} onClick={() => void check()}>
          {busy ? 'Vérification…' : 'Vérifier les contrats'}
        </button>
        {result && (
          <div aria-live="polite">
            <p>
              <b>Schémas suffisants :</b>{' '}
              {result.instruments
                .filter((i: Item) => i.state === 'available')
                .map((i: Item) => i.name)
                .join(', ')}
              .
            </p>
            {result.instruments
              .filter((i: Item) => i.missing.length)
              .map((i: Item) => (
                <p key={i.id}>
                  {i.name} · nécessite <code>{i.missing.join(', ')}</code>
                </p>
              ))}
          </div>
        )}
        {error && (
          <p role="alert" className="danger-text">
            {error}
          </p>
        )}
      </div>
    </details>
  )
}
export function UnionContract({ close }: { close: () => void }) {
  const [contract, set] = useState<Item | null>(null),
    [failure, err] = useState('')
  useEffect(() => {
    api('/api/union')
      .then(set)
      .catch((e) => err(notifyError(e)))
  }, [])
  return (
    <Modal title="Compatibilité UNION" kicker="Contrat v1 · Non connecté" close={close} wide>
      <p>
        Ce catalogue décrit les capacités d’AIME ONE. Aucun compte, projet ni contenu d’UNION n’est importé. La
        connexion nécessite encore l’adaptateur et la validation d’UNION.
      </p>
      {failure ? (
        <p role="alert" className="danger-text">
          {failure}
        </p>
      ) : !contract ? (
        <Spinner />
      ) : (
        <>
          <div className="cap-contract">
            <b>Correspondances proposées</b>
            {contract.candidates.map((x: Item) => (
              <div key={x.name}>
                <span>{x.name}</span>
                <code>{x.sources.join(' + ')}</code>
                <small>{x.native ? 'À valider' : 'Schéma absent'}</small>
              </div>
            ))}
          </div>
          <Preflight contract={contract} />
          <details className="one-notice">
            <summary>Ouvrir dans AIME ONE</summary>
            <p>
              Le contrat prévoit de conserver le même identifiant et de n’ouvrir que les surfaces et collections
              autorisées. L’autorisation est nominative, limitée dans le temps et vérifiée à chaque action.
              Toute publication exige une validation et une confirmation distinctes.
            </p>
          </details>
          <div className="one-actions">
            <a className="secondary" target="_blank" rel="noreferrer" href="/kit/union.txt">
              Guide du contrat <ArrowRight size={15} />
            </a>
            <button
              className="primary"
              onClick={() => download('aime-one-union-v1.json', JSON.stringify(contract, null, 2))}
            >
              <Download size={16} />
              Catalogue JSON
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
export function UnionButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="secondary" onClick={onClick}>
      <Unplug size={16} />
      Contrat UNION
    </button>
  )
}
