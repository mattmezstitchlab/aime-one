import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  AudioLines,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  Expand,
  GitFork,
  Headphones,
  Heart,
  ListMusic,
  ListOrdered,
  Maximize,
  Minimize,
  Minus,
  Music2,
  Network,
  PenLine,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Undo2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import {
  actorOf,
  available,
  can,
  createSimulation,
  momentOf,
  queue,
  reviewer,
  rundown,
  statusNames,
  transition,
  usage,
  visibleMusic,
} from '../../lib/simulation.js'
import { fold } from '../../lib/model.js'
import type { Item, StudioContext } from '../studio'
import { CheckField, Field, Modal } from './Common'
import './playlist.css'

type Mode = 'solo' | 'multi' | 'graph'
type Dialog = Item & { kind: string }
const status = (track: Item) => statusNames[track.status as keyof typeof statusNames]
const clock = (time: string) =>
  new Date(time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const duration = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
function roleName(d: Item, a: Item) {
  return d.roles[a.role].label
}
function ActorIcon({ role }: { role: string }) {
  const I =
    role === 'owner'
      ? Heart
      : role === 'dj'
        ? Headphones
        : role === 'organizer'
          ? CalendarDays
          : role === 'guest'
            ? UserRound
            : UsersRound
  return <I size={18} />
}
function Art({ track }: { track: Item }) {
  return track.cover ? (
    <img className="pl-art" src={`/photos/sleeve-${track.cover}.webp`} alt="" />
  ) : (
    <span className="pl-art">
      <Music2 size={18} />
    </span>
  )
}
function Badge({ track }: { track: Item }) {
  return <span className={'pl-badge ' + track.status}>{status(track)}</span>
}
function Group({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="prop-group" open={open}>
      <summary>
        {title}
        <ChevronDown size={14} />
      </summary>
      <div className="group-inner">{children}</div>
    </details>
  )
}
function Picker({
  label,
  value,
  set,
  children,
}: {
  label: string
  value: string
  set: (s: string) => void
  children: React.ReactNode
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
        {children}
      </select>
    </label>
  )
}
function MomentOptions({ d }: { d: Item }) {
  return (
    <>
      {d.moments.map((m: Item) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </>
  )
}

// The editor owns the lifetime of this local branch. No ctx.edit, persistence or host permission here.
export function usePlaylist(ctx: StudioContext) {
  const active = ctx.panel === 'simulation'
  const resource = ctx.catalog.instruments.find((t) => t.id === 'playlist')!
  const seed = ctx.catalog.playlist
  const options = useMemo(
    () =>
      ctx.trial
        ? [
            {
              id: ctx.trial.base.id,
              name: ctx.site.content.name,
              context: ctx.site.library.universes?.map((p: Item) => p.name).join(' ') || '',
              settings: ctx.site.library.instruments.find((p: Item) => p.id === 'playlist')?.settings || {},
            },
          ]
        : ctx.catalog.examples
            .concat(ctx.catalog.models.filter((m) => m.id === ctx.current.id))
            .map((p) => ({ id: p.id, name: p.name, context: p.universe, settings: {} }))
            .concat(
              ctx.rows
                .filter((p) => !p.archived)
                .map((p) => ({
                  id: p.id,
                  name: p.name,
                  context: p.universeName || 'Projet',
                  settings: p.library?.instruments?.find((i: Item) => i.id === 'playlist')?.settings || {},
                })),
            ),
    [ctx.catalog, ctx.rows, ctx.current.id, ctx.site, !!ctx.trial],
  )
  const [projectId, selectProject] = useState(''),
    [sessions, setSessions] = useState<Record<string, Item>>({})
  const [collection, setCollection] = useState('music')
  const [mode, setMode] = useState<Mode>('multi'),
    [actorId, setId] = useState(''),
    [guestId, setGuest] = useState(''),
    [dialog, pop] = useState<Dialog | null>(null),
    [error, fail] = useState('')
  const [query, search] = useState(''),
    [tab, setTab] = useState('actors'),
    [aiTab, setAiTab] = useState('rules'),
    [filter, setFilter] = useState('all'),
    [graphId, inspect] = useState(0)
  const project =
    options.find((p) => p.id === (projectId || ctx.simulationProject)) ||
    options.find((p) => p.id === seed.project) ||
    options[0]
  const initial = useMemo(
    () =>
      active
        ? createSimulation(
            seed,
            project.settings,
            /mariage/i.test(project.context),
            project.id === seed.project,
          )
        : null,
    [active, seed, project],
  )
  const session = active ? sessions[project.id] || initial : null
  const d: Item = session?.data
  const actor: Item = d && (actorOf(d, actorId) || d.actors[0])
  const center = useRef<HTMLDivElement>(null)
  function open(v: Dialog | null) {
    fail('')
    pop(v)
  }
  function selectMode(k: Mode) {
    setMode(k)
    inspect(0)
    center.current?.scrollTo(0, 0)
  }
  function perspective(id: string) {
    setId(id)
    if (!id || actorOf(d, id)?.role === 'guest') setGuest(id)
    search('')
    setFilter('all')
  }
  function send(cmd: Item) {
    if (!session) return false
    const next = transition(session, cmd)
    const entry = next.log.at(-1)
    setSessions((all) => ({ ...all, [project.id]: next }))
    inspect(0)
    if (entry?.result !== 'ok') {
      fail(entry.label)
      return false
    }
    if (entry?.track && cmd.op === 'approve') setFilter('all')
    fail('')
    return true
  }
  function changeProject(id: string) {
    selectProject(id)
    perspective('')
    center.current?.scrollTo(0, 0)
    inspect(0)
    open(null)
  }
  function reset() {
    setSessions((s) => {
      const next = { ...s }
      delete next[project.id]
      return next
    })
    changeProject(project.id)
    setMode('multi')
  }
  useEffect(() => {
    if (!active) {
      setSessions({})
      selectProject('')
      setMode('multi')
      perspective('')
      setTab('actors')
      setAiTab('rules')
      inspect(0)
      setCollection('music')
      open(null)
    }
  }, [active])
  useEffect(() => {
    if (!active) return
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.defaultPrevented || document.querySelector('dialog[open]')) return
      if (e.key.toLowerCase() === 's') {
        e.preventDefault()
        return
      }
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return
      if (['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        send({ op: e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo' })
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return {
    resource,
    active,
    seed,
    session: session as Item,
    d,
    actor,
    project,
    options,
    mode,
    selectMode,
    perspective,
    send,
    changeProject,
    open,
    dialog,
    error,
    fail,
    query,
    search,
    tab,
    setTab,
    aiTab,
    setAiTab,
    filter,
    setFilter,
    graphId,
    inspect,
    guestId,
    instruments: ctx.catalog.instruments,
    reset,
    center,
    collection,
    setCollection,
    trial: !!ctx.trial,
    exit: () =>
      ctx.endSimulation(
        ctx.trial ? { quota: String(d.rules.limit), validation: d.rules.validation } : undefined,
      ),
  }
}
type Sim = ReturnType<typeof usePlaylist>
export function SimulationBar({ sim, home }: { sim: Sim; home: React.ReactNode }) {
  return (
    <header className="studio-header pl-bar">
      <div className="flex items-center min-w-0">
        {home}
        <div className="rule-v logo-rule" />
        <span className="truncate">{sim.project.name}</span>
        <span className="state-badge">
          <i />
          Simulation
        </span>
      </div>
      <nav className="workspace-nav">
        <button className="on" onClick={() => sim.selectMode('multi')}>
          <UsersRound />
          Simulation multi-acteurs
        </button>
        <button onClick={() => sim.open({ kind: 'portfolio' })}>
          <BookOpen />
          Fiche instrument
        </button>
      </nav>
      <div className="header-actions flex items-center justify-end">
        <button
          className="icon"
          aria-label="Annuler la dernière action simulée"
          title="Annuler"
          disabled={!sim.session.past.length}
          onClick={() => sim.send({ op: 'undo' })}
        >
          <Undo2 />
        </button>
        <button
          className="icon"
          aria-label="Rétablir la dernière action simulée"
          title="Rétablir"
          disabled={!sim.session.future.length}
          onClick={() => sim.send({ op: 'redo' })}
        >
          <Redo2 />
        </button>
        <span className="rule-v history-rule" />
        <button
          className="icon"
          title="Réinitialiser"
          aria-label="Réinitialiser la simulation"
          onClick={() => sim.open({ kind: 'reset' })}
        >
          <RotateCcw />
        </button>
        <button className="primary" onClick={sim.exit}>
          <ArrowLeft size={15} />
          {sim.trial ? 'Retour à l’essai' : 'Quitter'}
        </button>
      </div>
    </header>
  )
}
function Playbook({ sim }: { sim: Sim }) {
  const { d, send } = sim
  function test(type: string) {
    const item =
      d.music.find((t: Item) => t.status === 'pending') || d.music.find((t: Item) => t.author) || d.music[0]
    const guest = d.actors.find((a: Item) => a.role === 'guest')
    if (type === 'conflict')
      send({ op: 'edit', track: item.id, version: item.revision ? item.revision - 1 : 1 })
    if (type === 'error') send({ op: 'propose', actor: guest.id, title: '', artist: '' })
    if (type === 'denied')
      send({ op: 'approve', actor: d.actors.find((a: Item) => a.role === 'visitor').id, track: item?.id })
    sim.selectMode('graph')
  }
  return (
    <>
      <Group title="Événements et dépendances">
        <div className="pl-steps">
          <span>Proposition</span>
          <span>Validation · {reviewer(d)}</span>
          <span>{d.rules.desk ? 'Conducteur DJ' : 'Régie en pause'}</span>
          <span>{d.rules.prepare ? 'Préparation requise' : 'Préparation facultative'}</span>
          <span>Diffusion simulée</span>
        </div>
      </Group>
      <Group title="Tester un cas">
        <p className="pl-help">Chaque essai passe par les règles actives et laisse une trace dans le graphe.</p>
        <button className="secondary" onClick={() => test('denied')}>
          Refus d’accès
        </button>
        <button className="secondary" onClick={() => test('error')}>
          Erreur de saisie
        </button>
        <button className="secondary" onClick={() => test('conflict')}>
          Conflit de version
        </button>
        <button className="secondary" disabled={!sim.session.past.length} onClick={() => send({ op: 'undo' })}>
          Annuler la dernière action
        </button>
      </Group>
    </>
  )
}
export function PlaylistAI({ sim, showCenter }: { sim: Sim; showCenter: () => void }) {
  const { d, send, aiTab, setAiTab } = sim
  const rule = (field: string, value: string | boolean | number) => send({ op: 'rule', field, value })
  return (
    <>
      <div className="tabs">
        <button className={aiTab === 'rules' ? 'active' : ''} onClick={() => setAiTab('rules')}>
          Règles
        </button>
        <button className={aiTab === 'events' ? 'active' : ''} onClick={() => setAiTab('events')}>
          Événements
        </button>
      </div>
      <div className="rail-content pl-side nice-scroll">
        <button
          className="pl-instrument"
          aria-label="Choisir un instrument ou une application"
          onClick={() => sim.open({ kind: 'instruments' })}
        >
          <span>
            <ListMusic size={19} />
          </span>
          <div>
            <b>Playlist</b>
            <small>Instrument · v{sim.resource.version}</small>
          </div>
          <ChevronRight size={16} />
        </button>
        {aiTab === 'rules' ? (
          <>
            <Group title="Suggestions">
              <CheckField label="Suggestions ouvertes" checked={d.rules.open} set={(v) => rule('open', v)} />
              <div className="field" role="group" aria-label="Limite par invité">
                <span>Limite par invité</span>
                <div className="pl-stepper">
                  <button
                    aria-label="Réduire le quota"
                    disabled={d.rules.limit <= 1}
                    onClick={() => rule('limit', d.rules.limit - 1)}
                  >
                    <Minus size={14} />
                  </button>
                  <output data-quota>{d.rules.limit}</output>
                  <button
                    aria-label="Augmenter le quota"
                    disabled={d.rules.limit >= 10}
                    onClick={() => rule('limit', d.rules.limit + 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <CheckField label="Ajout libre" checked={d.rules.free} set={(v) => rule('free', v)} />
              <p className="pl-help">Un titre refusé ou annulé libère une place. Les doublons sont bloqués.</p>
            </Group>
            <Group title="Validation">
              <Picker label="Qui valide ?" value={d.rules.validation} set={(v) => rule('validation', v)}>
                <option value="owner">{d.roles.owner.label}</option>
                <option value="organizer">Organisateur</option>
                <option value="auto">Automatique</option>
              </Picker>
              <p className="pl-help">
                {d.rules.validation === 'auto'
                  ? 'Les prochaines suggestions seront validées dès leur dépôt.'
                  : 'Seuls les titres validés rejoignent la régie.'}
              </p>
            </Group>
            <Group title="Régie DJ">
              <CheckField label="Conducteur actif" checked={d.rules.desk} set={(v) => rule('desk', v)} />
              <CheckField
                label="Préparation obligatoire"
                checked={d.rules.prepare}
                set={(v) => rule('prepare', v)}
              />
            </Group>
            <Group title="Dépendances" open={false}>
              <CheckField
                label="Collection musicale liée"
                checked={d.rules.linked}
                set={(v) => rule('linked', v)}
              />
              <p className="pl-help">
                La déconnexion simulée suspend les interactions sans effacer de données. Le journal reste
                accessible.
              </p>
              <button className="secondary" onClick={() => setAiTab('events')}>
                Tester les règles
              </button>
            </Group>
          </>
        ) : (
          <div
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('button')) showCenter()
            }}
          >
            <Playbook sim={sim} />
          </div>
        )}
      </div>
      <div className="rail-foot">
        <button
          className="menu-line"
          onClick={() => {
            sim.selectMode('graph')
            showCenter()
          }}
        >
          <Network size={16} />
          <span>Graphe de causalité</span>
          <ChevronRight size={15} />
        </button>
        <button className="menu-line" onClick={() => sim.open({ kind: 'reset' })}>
          <RotateCcw size={16} />
          <span>Réinitialiser</span>
        </button>
      </div>
    </>
  )
}
function ActorSelect({ sim, label = 'Acteur simulé' }: { sim: Sim; label?: string }) {
  return (
    <Picker label={label} value={sim.actor.id} set={sim.perspective}>
      {sim.d.actors.map((a: Item) => (
        <option key={a.id} value={a.id}>
          {a.name} · {roleName(sim.d, a)}
        </option>
      ))}
    </Picker>
  )
}
export function PlaylistME({ sim, showCenter }: { sim: Sim; showCenter: () => void }) {
  const { d, actor: a, tab, setTab } = sim
  const role = d.roles[a.role]
  return (
    <>
      <div className="tabs">
        <button className={tab === 'actors' ? 'active' : ''} onClick={() => setTab('actors')}>
          Acteurs
        </button>
        <button className={tab === 'data' ? 'active' : ''} onClick={() => setTab('data')}>
          Données
        </button>
      </div>
      <div className="prop-scroll pl-side nice-scroll">
        <Group title="Contexte">
          <Picker label="Projet simulé" value={sim.project.id} set={sim.changeProject}>
            {sim.options.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </Picker>
        </Group>
        {tab === 'actors' ? (
          <>
            <Group title="Perspective">
              <ActorSelect sim={sim} />
              <Picker
                label="Rôle simulé"
                value={a.role}
                set={(v) => sim.perspective(d.actors.find((person: Item) => person.role === v).id)}
              >
                {Object.entries(d.roles as Record<string, Item>).map(([id, r]) => (
                  <option key={id} value={id}>
                    {r.name}
                  </option>
                ))}
              </Picker>
              <button className="pl-actor-edit" onClick={() => sim.open({ kind: 'actor', actor: a })}>
                <span>
                  <UserRound size={16} />
                </span>
                <div>
                  <b>{a.name}</b>
                  <small>{d.organizations.find((org: Item) => org.id === a.org)?.name}</small>
                </div>
                <PenLine size={14} />
              </button>
              <button
                className="secondary"
                onClick={() => {
                  sim.selectMode('solo')
                  showCenter()
                }}
              >
                <EyeIcon />
                Voir sa perspective
              </button>
            </Group>
            <Group title="Permissions simulées">
              {role.permissions.map((k: string) => (
                <CheckField
                  key={k}
                  label={d.permissions[k]}
                  checked={!a.disabled.includes(k)}
                  set={() => sim.send({ op: 'permission', target: a.id, key: k })}
                />
              ))}
              <p className="pl-help">Ces réglages n’accordent aucun droit réel.</p>
            </Group>
          </>
        ) : (
          <>
            <Group title="Collections">
              <Picker label="Collection simulée" value={sim.collection} set={sim.setCollection}>
                <option value="music">Morceaux · {d.music.length}</option>
                <option value="actors">Acteurs · {d.actors.length}</option>
                <option value="moments">Moments · {d.moments.length}</option>
                <option value="organizations">Organisations · {d.organizations.length}</option>
              </Picker>
              <div className="pl-data">
                {sim.collection === 'music'
                  ? d.music.map((t: Item) => (
                      <button key={t.id} onClick={() => sim.open({ kind: 'edit', track: t })}>
                        <Art track={t} />
                        <span>
                          {t.title}
                          <small>
                            {t.artist} · {status(t)}
                          </small>
                        </span>
                        <PenLine size={14} />
                      </button>
                    ))
                  : sim.collection === 'actors'
                    ? d.actors.map((person: Item) => (
                        <button key={person.id} onClick={() => sim.open({ kind: 'actor', actor: person })}>
                          <ActorIcon role={person.role} />
                          <span>
                            {person.name}
                            <small>{roleName(d, person)}</small>
                          </span>
                          <PenLine size={14} />
                        </button>
                      ))
                    : sim.collection === 'moments'
                      ? d.moments.map((m: Item) => (
                          <button
                            key={m.id}
                            onClick={() =>
                              sim.open({
                                kind: 'moments',
                                actor: d.actors.find((p: Item) => p.role === 'owner'),
                              })
                            }
                          >
                            {m.time} · {m.name}
                            <PenLine size={14} />
                          </button>
                        ))
                      : d.organizations.map((o: Item) => (
                          <div key={o.id}>
                            <b>{o.name}</b>
                            <small>
                              {d.actors
                                .filter((p: Item) => p.org === o.id)
                                .map((p: Item) => p.name)
                                .join(', ') || 'Aucun acteur'}
                            </small>
                          </div>
                        ))}
              </div>
            </Group>
            <Group title="Préférences musicales">
              <p>{d.preference || 'Aucune indication'}</p>
              <button
                className="secondary"
                onClick={() =>
                  sim.open({ kind: 'moments', actor: d.actors.find((p: Item) => p.role === 'owner') })
                }
              >
                Modifier les préférences
              </button>
            </Group>
          </>
        )}
      </div>
      <div className="pl-safety">
        <ShieldCheck size={16} />
        <span>
          Données fictives · UNION non connecté
          <br />
          Aucun envoi ni diffusion audio.
        </span>
      </div>
    </>
  )
}
function EyeIcon() {
  return <UserRound size={15} />
}
function Track({ sim, track: t, meta }: { sim: Sim; track: Item; meta?: string }) {
  return (
    <button
      className="pl-track"
      data-track={t.id}
      onClick={() => sim.open({ kind: 'track', track: t })}
      title="Consulter la fiche et l’historique"
    >
      <Art track={t} />
      <span>
        <b>{t.title}</b>
        <small>{t.artist}</small>
        {meta && <small>{meta}</small>}
      </span>
      <i>{duration(t.duration)}</i>
    </button>
  )
}
function Guest({ sim, a }: { sim: Sim; a: Item }) {
  const { d, query, search } = sim
  const list = visibleMusic(d, a)
    .slice()
    .sort((x: Item, y: Item) => y.submitted.localeCompare(x.submitted))
  const matches = d.music.filter(
    (t: Item) =>
      (t.status === 'catalog' || t.author === a.id || available(t)) &&
      fold(t.title + ' ' + t.artist).includes(fold(query)),
  )
  const count = usage(d, a.id)
  const allowed = can(d, a, 'suggest') && d.rules.open && count < d.rules.limit
  const propose = (t?: Item) => sim.open({ kind: 'propose', actor: a, track: t, title: query })
  return (
    <>
      <div className="pl-caption">
        <b>Mes suggestions</b>
        <span>
          {count} / {d.rules.limit}
        </span>
      </div>
      <div className="pl-meter">
        <i style={{ width: Math.min(100, (100 * count) / d.rules.limit) + '%' }} />
      </div>
      <label className="pl-search">
        <Search size={15} />
        <input
          aria-label="Rechercher un morceau"
          placeholder="Titre ou artiste…"
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {query.trim() && (
        <div className="pl-results">
          {matches.length ? (
            matches.map((t: Item) => (
              <button key={t.id} disabled={!allowed || t.status !== 'catalog'} onClick={() => propose(t)}>
                <Art track={t} />
                <span>
                  <b>{t.title}</b>
                  <small>{t.artist}</small>
                </span>
                {t.status === 'catalog' ? <Plus size={16} /> : <small>Proposé</small>}
              </button>
            ))
          ) : (
            <small>Aucun titre dans le répertoire fictif.</small>
          )}
        </div>
      )}
      {allowed ? (
        <button
          className="primary pl-wide"
          onClick={() => (d.rules.free ? propose() : sim.open({ kind: 'directory', actor: a }))}
        >
          <Plus size={15} />
          {d.rules.free ? 'Proposer un morceau' : 'Choisir un morceau'}
        </button>
      ) : (
        <p className="pl-alert">
          {!can(d, a, 'suggest')
            ? 'Permission de proposer suspendue.'
            : !d.rules.open
              ? 'Suggestions fermées.'
              : 'Quota de suggestions atteint.'}
        </p>
      )}
      {!query && allowed && d.rules.free && (
        <button className="pl-link" onClick={() => sim.open({ kind: 'directory', actor: a })}>
          Parcourir le répertoire <ChevronRight size={13} />
        </button>
      )}
      {list.map((t: Item) => (
        <article className="pl-row" key={t.id} data-status={t.status}>
          <Track sim={sim} track={t} />
          <div className="pl-between">
            <Badge track={t} />
            {t.status === 'pending' && can(d, a, 'withdraw') && (
              <button
                className="pl-link"
                onClick={() => sim.send({ op: 'withdraw', actor: a.id, track: t.id, version: t.revision })}
              >
                Annuler
              </button>
            )}
          </div>
          {t.reason && <small>{t.reason}</small>}
        </article>
      ))}
      {!list.length && <p className="pl-help">Vos propositions apparaîtront ici.</p>}
    </>
  )
}
function Order({ sim, track: t, a }: { sim: Sim; track: Item; a: Item }) {
  const { d } = sim
  const line = queue(d, t.moment)
  const place = line.findIndex((u: Item) => u.id === t.id)
  const send = (extra: Item) => sim.send({ actor: a.id, track: t.id, version: t.revision, ...extra })
  if (!can(d, a, 'sort')) return <small>{momentOf(d, t.moment)?.name}</small>
  return (
    <div className="pl-order">
      <select
        aria-label={'Moment de ' + t.title}
        value={t.moment}
        disabled={t.status === 'played'}
        onChange={(e) => send({ op: 'assign', moment: e.target.value })}
      >
        <MomentOptions d={d} />
      </select>
      {place >= 0 && (
        <>
          <button
            className="icon mini"
            aria-label={'Monter ' + t.title}
            title="Monter"
            disabled={!place}
            onClick={() => send({ op: 'move', direction: -1 })}
          >
            <ArrowUp />
          </button>
          <button
            className="icon mini"
            aria-label={'Descendre ' + t.title}
            title="Descendre"
            disabled={place === line.length - 1}
            onClick={() => send({ op: 'move', direction: 1 })}
          >
            <ArrowDown />
          </button>
        </>
      )}
    </div>
  )
}
function Review({ sim, a }: { sim: Sim; a: Item }) {
  const { d, filter, setFilter } = sim
  const all = visibleMusic(d, a).filter((t: Item) => t.status !== 'withdrawn')
  const waiting = all
    .filter((t: Item) => t.status === 'pending')
    .sort((x: Item, y: Item) => y.submitted.localeCompare(x.submitted))
  const accepted = rundown(d).map((r: Item) => r.track)
  const rejected = all.filter((t: Item) => t.status === 'rejected')
  const list =
    filter === 'accepted'
      ? accepted
      : filter === 'pending'
        ? waiting
        : filter === 'rejected'
          ? rejected
          : [...waiting, ...accepted, ...rejected]
  return (
    <>
      <div className="pl-caption">
        <b>Propositions</b>
        <span>{waiting.length} en attente</span>
      </div>
      <select
        aria-label="Filtrer les propositions"
        className="pl-select"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">Toutes · {all.length}</option>
        <option value="pending">En attente · {waiting.length}</option>
        <option value="accepted">Retenues · {accepted.length}</option>
        <option value="rejected">Refusées · {rejected.length}</option>
      </select>
      {can(d, a, 'program') && (
        <button className="secondary pl-wide" onClick={() => sim.open({ kind: 'moments', actor: a })}>
          <SlidersHorizontal size={14} />
          Moments et préférences
        </button>
      )}
      {list.map((t: Item) => {
        const review =
          can(d, a, 'review') &&
          a.role ===
            (t.status === 'pending'
              ? t.validator
              : d.rules.validation === 'auto'
                ? 'owner'
                : d.rules.validation)
        return (
          <article className="pl-row" data-status={t.status} key={t.id}>
            <Track sim={sim} track={t} meta={'Par ' + actorOf(d, t.author)?.name} />
            {t.status !== 'rejected' && <Order sim={sim} a={a} track={t} />}
            {t.status === 'pending' && review ? (
              <div className="pl-vote">
                <button
                  onClick={() => sim.send({ op: 'approve', actor: a.id, track: t.id, version: t.revision })}
                  className="primary"
                >
                  <Check size={15} />
                  Valider
                </button>
                <button className="secondary" onClick={() => sim.open({ kind: 'reject', actor: a, track: t })}>
                  <X size={14} />
                  Refuser
                </button>
              </div>
            ) : (
              <div className="pl-between">
                <Badge track={t} />
                {review && ['approved', 'rejected'].includes(t.status) ? (
                  <button
                    className="pl-link"
                    onClick={() => sim.send({ op: 'reopen', actor: a.id, track: t.id, version: t.revision })}
                  >
                    Réexaminer
                  </button>
                ) : t.status === 'pending' ? (
                  <small>{d.roles[t.validator].label}</small>
                ) : null}
              </div>
            )}
          </article>
        )
      })}
      {!list.length && <p className="pl-help">Aucune proposition dans cette sélection.</p>}
    </>
  )
}
function Desk({ sim, a, full = false }: { sim: Sim; a: Item; full?: boolean }) {
  const { d } = sim
  const list = rundown(d)
  if (a.role === 'dj' && !d.rules.desk) return <p className="pl-alert">La régie est en pause.</p>
  return (
    <>
      <div className="pl-caption">
        <b>Conducteur</b>
        <span>
          {list.length} titre{list.length === 1 ? '' : 's'}
        </span>
      </div>
      {!full && (
        <button className="secondary pl-wide" onClick={() => sim.open({ kind: 'desk', actor: a })}>
          <ListOrdered size={15} />
          Voir le conducteur
        </button>
      )}
      {d.preference && <p className="pl-direction">{d.preference}</p>}
      {d.moments.map((m: Item) => {
        const rows = list.filter((r: Item) => r.moment.id === m.id)
        return (
          <section className="pl-moment" key={m.id}>
            <h4>
              <Clock3 size={13} />
              {m.time} · {m.name}
            </h4>
            {!rows.length && <small>Pas de titre validé</small>}
            {rows.map(({ track: t, time }: Item) => {
              const send = (op: string) => sim.send({ op, actor: a.id, track: t.id, version: t.revision })
              return (
                <article className="pl-row" key={t.id} data-status={t.status}>
                  <Track sim={sim} track={t} meta={full ? time : undefined} />
                  <Order sim={sim} track={t} a={a} />
                  {t.note && <p className="pl-note">{t.note}</p>}
                  <div className="pl-between">
                    <Badge track={t} />
                    {can(d, a, 'prepare') && (
                      <button
                        className="pl-link"
                        onClick={() => sim.open({ kind: 'note', actor: a, track: t, full })}
                      >
                        <PenLine size={12} />
                        Note
                      </button>
                    )}
                  </div>
                  <div className="pl-vote">
                    {t.status === 'approved' && can(d, a, 'prepare') && (
                      <button className="secondary" onClick={() => send('prepare')}>
                        <Check size={14} />
                        Préparer
                      </button>
                    )}
                    {(t.status === 'prepared' || (!d.rules.prepare && t.status === 'approved')) &&
                      can(d, a, 'play') && (
                        <button className="primary" onClick={() => send('play')}>
                          Marquer diffusé
                        </button>
                      )}
                  </div>
                </article>
              )
            })}
          </section>
        )
      })}
    </>
  )
}
function ActorCard({ a, sim }: { a: Item; sim: Sim }) {
  const { d } = sim
  const body = useRef<HTMLDivElement>(null)
  const latest = sim.session.log.at(-1)
  useEffect(() => {
    const list = body.current
    if (!list || !latest?.track || latest.result !== 'ok' || latest.id <= sim.session.initialCount) return
    const row = list
      .querySelector<HTMLElement>(`[data-track="${CSS.escape(latest.track)}"]`)
      ?.closest<HTMLElement>('.pl-row')
    if (!row) return
    if (list.scrollHeight > list.clientHeight && latest.actor !== a.id) {
      const b = list.getBoundingClientRect(),
        r = row.getBoundingClientRect()
      if (r.top < b.top || r.bottom > b.bottom) list.scrollTop += r.top - b.top - 16
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      row.animate([{ backgroundColor: 'var(--selected)' }, { backgroundColor: 'transparent' }], {
        duration: 900,
      })
  }, [latest, a.id, sim.session.initialCount])
  function individual() {
    sim.perspective(a.id)
    sim.selectMode('solo')
  }
  const guest = a.role === 'guest',
    review = a.role === 'owner' || a.role === 'organizer',
    dj = a.role === 'dj'
  return (
    <section
      className="pl-person"
      data-role={a.role}
      data-current={sim.actor.id === a.id}
      aria-label={'Vue ' + roleName(d, a)}
    >
      <div className="pl-person-head">
        <span>
          <ActorIcon role={a.role} />
        </span>
        <div>
          <h3>{roleName(d, a)}</h3>
          <small>{a.name}</small>
        </div>
        {sim.mode === 'multi' && (
          <button
            className="icon mini"
            onClick={individual}
            aria-label={'Isoler la vue ' + roleName(d, a)}
            title="Vue individuelle"
          >
            <Expand />
          </button>
        )}
      </div>
      <div className="pl-person-body nice-scroll" ref={body}>
        {!d.rules.linked ? (
          <p className="pl-alert">Collection déconnectée. Rétablissez le lien dans AI → Dépendances.</p>
        ) : !can(d, a, 'read') ? (
          <p className="pl-alert">Lecture suspendue pour cette perspective.</p>
        ) : guest ? (
          <Guest sim={sim} a={a} />
        ) : review ? (
          <Review sim={sim} a={a} />
        ) : dj ? (
          <Desk sim={sim} a={a} />
        ) : (
          <>
            <div className="pl-caption">
              <b>Playlist validée</b>
            </div>
            {visibleMusic(d, a).map((t: Item) => (
              <article className="pl-row" key={t.id}>
                <Track sim={sim} track={t} />
                <Order sim={sim} track={t} a={a} />
                <Badge track={t} />
              </article>
            ))}
            {!visibleMusic(d, a).length && <small>Aucun titre validé.</small>}
          </>
        )}
      </div>
    </section>
  )
}
function EventDetails({ entry: e, sim }: { entry: Item; sim: Sim }) {
  return (
    <dl className="pl-detail">
      <dt>Date</dt>
      <dd>{new Date(e.at).toLocaleString('fr-FR')}</dd>
      <dt>Acteur</dt>
      <dd>
        {e.who} · {e.role}
      </dd>
      <dt>Information</dt>
      <dd>
        {e.subject}
        {e.moment ? ' · ' + e.moment : ''}
      </dd>
      <dt>Règle</dt>
      <dd>{e.rule}</dd>
      <dt>Validation</dt>
      <dd>{e.validator}</dd>
      <dt>Permission</dt>
      <dd>
        {sim.d.permissions[e.permission] || e.permission} <code>{e.permission}</code>
      </dd>
      <dt>Vues actualisées</dt>
      <dd>{e.views.join(' · ')}</dd>
      {e.track && (
        <>
          <dt>Relation</dt>
          <dd>
            <code>{e.track}</code> {e.version ? '· v' + e.version : ''}
          </dd>
        </>
      )}
    </dl>
  )
}
function Graph({ sim }: { sim: Sim }) {
  const [scope, filter] = useState('')
  const validScope = sim.d.music.some((t: Item) => t.id === scope && t.author) ? scope : ''
  const rows = sim.session.log.filter(
    (e: Item) => !validScope || e.track === validScope || e.related === validScope,
  )
  const current = rows.find((e: Item) => e.id === sim.graphId) || rows.at(-1)
  return (
    <section className="pl-graph">
      <div className="pl-between">
        <h3>Graphe de causalité</h3>
        <select
          className="pl-select"
          aria-label="Filtrer le journal"
          value={validScope}
          onChange={(e) => {
            filter(e.target.value)
            sim.inspect(0)
          }}
        >
          <option value="">Toutes les actions</option>
          {sim.d.music
            .filter((t: Item) => t.author)
            .map((t: Item) => (
              <option value={t.id} key={t.id}>
                {t.title}
              </option>
            ))}
        </select>
      </div>
      {current && (
        <>
          <div className={'pl-flow ' + current.result}>
            <div>
              <UserRound />
              <small>Acteur</small>
              <b>{current.who}</b>
            </div>
            <ArrowRight />
            <div>
              <ShieldCheck />
              <small>{current.result === 'ok' ? 'Décision' : 'Blocage'}</small>
              <b>{current.label}</b>
            </div>
            <ArrowRight />
            <div>
              <Network />
              <small>Conséquence</small>
              <b>{current.views.join(' · ')}</b>
            </div>
          </div>
          <div className="pl-trace">
            <div>
              <b>
                #{current.id} · {current.label}
              </b>
              <p>{current.from && current.to ? current.from + ' → ' + current.to : current.subject}</p>
              <EventDetails entry={current} sim={sim} />
            </div>
            <div>
              <h4>Journal · du plus récent au plus ancien</h4>
              <div className="pl-events">
                {[...rows].reverse().map((e: Item) => (
                  <button key={e.id} aria-pressed={current.id === e.id} onClick={() => sim.inspect(e.id)}>
                    <i className={e.result} />
                    <span>
                      <b>{e.label}</b>
                      <small>
                        {e.who} · {e.subject}
                      </small>
                    </span>
                    <time title={e.at}>{clock(e.at)}</time>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {!current && <p className="pl-help">Le journal se remplit à chaque interaction.</p>}
    </section>
  )
}
export function PlaylistStage({ sim, expanded, expand }: { sim: Sim; expanded: boolean; expand: () => void }) {
  const { d, actor: a, mode, selectMode } = sim
  const latest = sim.session.log.at(-1)
  const role = (k: string) => d.actors.find((p: Item) => p.role === k)
  const retained = d.music.filter(available).length
  const prepared = d.music.filter((t: Item) => t.status === 'prepared').length
  const played = d.music.filter((t: Item) => t.status === 'played').length
  const group = [
    actorOf(d, sim.guestId) || role('guest'),
    ['owner', 'organizer', 'collaborator', 'visitor'].includes(a.role)
      ? a
      : role(d.rules.validation === 'organizer' ? 'organizer' : 'owner'),
    role('dj'),
  ]
  return (
    <>
      <div className="pl-tools">
        <h2 className="zone-title">
          <b>+</b>
          <span>—</span> Simulation
        </h2>
        <div className="switch pl-modes" role="group" aria-label="Mode de représentation">
          <button
            aria-pressed={mode === 'solo'}
            aria-label="Vue individuelle"
            onClick={() => selectMode('solo')}
          >
            <UserRound size={15} />
            Individuelle
          </button>
          <button
            aria-pressed={mode === 'multi'}
            aria-label="Vues simultanées des acteurs"
            onClick={() => selectMode('multi')}
          >
            <UsersRound size={16} />
            Simultanées
          </button>
          <button
            aria-pressed={mode === 'graph'}
            aria-label="Graphe de causalité"
            onClick={() => selectMode('graph')}
          >
            <GitFork size={15} />
            Causalité
          </button>
        </div>
        <button
          className="icon expand"
          onClick={expand}
          aria-label={expanded ? 'Rétablir les panneaux' : 'Agrandir le canevas'}
        >
          {expanded ? <Minimize /> : <Maximize />}
        </button>
      </div>
      <div className="pl-surface nice-scroll" ref={sim.center}>
        <header className="pl-hero">
          <div className="pl-eyebrow">
            <AudioLines size={16} /> {sim.project.name} · Simulation
          </div>
          <h2>Playlist collaborative</h2>
          <div className="pl-metrics">
            {d.music.filter((t: Item) => t.status === 'pending').length} en attente <i /> {retained} retenu
            {retained > 1 ? 's' : ''} <i /> {prepared} préparé{prepared > 1 ? 's' : ''}
            {played > 0 && (
              <>
                <i />
                {played} diffusé{played > 1 ? 's' : ''}
              </>
            )}
          </div>
        </header>
        {mode === 'solo' && (
          <div className="pl-choose">
            <ActorSelect sim={sim} label="Perspective" />
          </div>
        )}
        {mode === 'graph' ? (
          <Graph sim={sim} key={sim.project.id} />
        ) : (
          <>
            {mode === 'multi' && (
              <nav className="pl-jump" aria-label="Accès aux vues simultanées">
                {group.map((person) => (
                  <button
                    key={person.id}
                    onClick={() =>
                      sim.center.current
                        ?.querySelector(`[data-role="${person.role}"]`)
                        ?.scrollIntoView({ block: 'start' })
                    }
                  >
                    <ActorIcon role={person.role} />
                    {roleName(d, person)}
                  </button>
                ))}
              </nav>
            )}
            <div className={'pl-cards ' + mode}>
              {(mode === 'solo' ? [a] : group).map((item: Item) => (
                <ActorCard sim={sim} a={item} key={item.id} />
              ))}
            </div>
          </>
        )}
      </div>
      <button className={'pl-live ' + (latest?.result || '')} onClick={() => selectMode('graph')}>
        {!latest || latest.result === 'ok' ? <Activity size={16} /> : <CircleAlert size={16} />}
        <span role="status">
          {latest ? `${latest.who} · ${latest.label} — ${latest.subject}` : 'Simulation prête'}
        </span>
        <b>Journal · {sim.session.log.length}</b>
        <ChevronRight size={15} />
      </button>
    </>
  )
}
function Moments({ sim, actor: a }: { sim: Sim; actor: Item }) {
  const [rows, set] = useState<Item[]>(sim.d.moments),
    [pref, change] = useState(sim.d.preference)
  function patch(i: number, k: string, v: string) {
    set(rows.map((m, n) => (i === n ? { ...m, [k]: v } : m)))
  }
  function move(i: number) {
    const next = rows.slice()
    next.splice(i - 1, 0, next.splice(i, 1)[0])
    set(next)
  }
  return (
    <>
      <p>
        Les moments suivent l’ordre du conducteur. Un moment déjà attribué doit être libéré avant son retrait.
      </p>
      {rows.map((m, i) => (
        <div key={m.id} className="pl-moment-form">
          <input
            aria-label={'Nom du moment ' + (i + 1)}
            value={m.name}
            onChange={(e) => patch(i, 'name', e.target.value)}
            maxLength={36}
          />
          <input
            type="time"
            aria-label={'Heure ' + (i + 1)}
            value={m.time}
            onChange={(e) => patch(i, 'time', e.target.value)}
          />
          <button
            className="icon mini"
            disabled={i === 0}
            aria-label="Avancer le moment"
            onClick={() => move(i)}
          >
            <ArrowUp />
          </button>
          <button
            className="icon mini"
            aria-label="Retirer le moment"
            disabled={rows.length === 1}
            onClick={() => set(rows.filter((_, n) => i !== n))}
          >
            <X />
          </button>
        </div>
      ))}
      <button
        className="secondary"
        disabled={rows.length >= 12}
        onClick={() => set([...rows, { id: crypto.randomUUID(), name: '', time: '22:00' }])}
      >
        <Plus size={15} />
        Ajouter un moment
      </button>
      <Field label="Préférences musicales" rows={2} max={180} value={pref} set={change} />
      <button
        className="primary"
        onClick={() => {
          if (
            rows !== sim.d.moments &&
            !sim.send({ op: 'moments', actor: a.id, value: rows, preference: pref })
          )
            return
          if (
            pref !== sim.d.preference &&
            rows === sim.d.moments &&
            !sim.send({ op: 'preference', actor: a.id, value: pref })
          )
            return
          sim.open(null)
        }}
      >
        Enregistrer
      </button>
    </>
  )
}
export function Portfolio({ r }: { r: Item }) {
  return (
    <div className="pl-portfolio">
      {Object.entries(r.portfolio as Record<string, string>).map(([k, v]) => (
        <div key={k}>
          <strong>{k}</strong>
          <p>{v}</p>
        </div>
      ))}
      <div>
        <strong>Version et compatibilité</strong>
        <p>
          v{r.version} · AIME ONE {r.compatibility} · {r.contract}
        </p>
      </div>
      <div>
        <strong>Licence</strong>
        <p>
          {r.license} · {r.conditions}
        </p>
      </div>
      <div>
        <strong>Installation</strong>
        <p>
          Dans Instruments, choisissez Playlist puis un projet et confirmez vos paramètres. L’installation
          enregistre le réglage de départ, jamais les essais. UNION n’est pas connecté.
        </p>
      </div>
    </div>
  )
}
export function PlaylistModal({ sim }: { sim: Sim }) {
  const m = sim.dialog!
  const { d, open, send } = sim
  const a = m.actor,
    t = m.track
  const [name, rename] = useState(t?.title || m.title || (m.kind === 'actor' ? a?.name : '') || ''),
    [artist, setArtist] = useState(t?.artist || ''),
    [org, assign] = useState(a?.org || ''),
    [moment, slot] = useState(d.moments[0].id),
    [note, setNote] = useState(m.kind === 'note' ? t?.note || '' : ''),
    [minutes, length] = useState('3')
  const titles: Record<string, string> = {
    track: 'Historique du morceau',
    propose: 'Proposer un morceau',
    directory: 'Répertoire fictif',
    reject: 'Refuser la proposition',
    actor: 'Modifier l’acteur',
    moments: 'Moments et préférences',
    note: 'Note de régie',
    desk: 'Conducteur musical',
    edit: 'Modifier le morceau',
    portfolio: 'Playlist collaborative',
    instruments: 'Instruments et applications',
    reset: 'Réinitialiser la simulation ?',
  }
  function finish(cmd: Item) {
    if (send({ actor: a?.id, track: t?.id, version: t?.revision, ...cmd })) {
      if (m.kind === 'propose') {
        sim.search('')
        sim.setFilter('all')
      }
      if (m.full) open({ kind: 'desk', actor: a })
      else open(null)
    }
  }
  const close = () => (m.full ? open({ kind: 'desk', actor: a }) : open(null))
  return (
    <Modal
      title={titles[m.kind]}
      close={close}
      kicker={m.kind === 'portfolio' ? 'Portfolio vivant · AIME ONE' : 'Simulation · Données fictives'}
      wide={['desk', 'portfolio', 'moments'].includes(m.kind)}
    >
      {m.kind === 'instruments' && (
        <>
          <p>
            Playlist propose la simulation multi-acteurs. Les autres instruments s’ouvrent en démonstration sans
            interrompre vos essais.
          </p>
          <div className="pl-data">
            {sim.instruments
              .filter((t) => t.ready)
              .map((t) => (
                <button
                  key={t.id}
                  onClick={() => (t.id === 'playlist' ? open(null) : open({ kind: 'demo', resource: t }))}
                >
                  <span>
                    {t.name}
                    <small>{t.id === 'playlist' ? 'Simulation active' : t.description}</small>
                  </span>
                  {t.id === 'playlist' ? <Check size={16} /> : <ChevronRight size={16} />}
                </button>
              ))}
          </div>
        </>
      )}
      {m.kind === 'directory' && (
        <div className="pl-data">
          {d.music
            .filter((x: Item) => x.status === 'catalog')
            .map((x: Item) => (
              <button key={x.id} onClick={() => open({ kind: 'propose', actor: a, track: x })}>
                <Art track={x} />
                <span>
                  <b>{x.title}</b>
                  <small>{x.artist}</small>
                </span>
                <Plus size={15} />
              </button>
            ))}
          {!d.music.some((x: Item) => x.status === 'catalog') && (
            <p>Tous les titres du répertoire ont été proposés.</p>
          )}
        </div>
      )}
      {['propose', 'edit'].includes(m.kind) && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            finish({ op: m.kind, title: name, artist, moment, duration: Math.round(Number(minutes) * 60) })
          }}
        >
          {m.kind === 'propose' && t ? (
            <div className="pl-track">
              <Art track={t} />
              <span>
                <b>{t.title}</b>
                <small>{t.artist}</small>
              </span>
            </div>
          ) : (
            <>
              <Field label="Titre du morceau" value={name} set={rename} max={80} />
              <Field label="Artiste" value={artist} set={setArtist} max={80} />
              {m.kind === 'propose' && (
                <Field label="Durée approximative (min)" type="number" value={minutes} set={length} />
              )}
            </>
          )}
          {m.kind === 'propose' && (
            <>
              <Picker label="Moment musical" value={moment} set={slot}>
                <MomentOptions d={d} />
              </Picker>
              <p>{d.preference}</p>
            </>
          )}
          <button className="primary">{m.kind === 'propose' ? 'Proposer' : 'Enregistrer'}</button>
        </form>
      )}
      {m.kind === 'actor' && (
        <>
          <Field label="Nom de l’acteur" value={name} set={rename} max={48} />
          <Picker label="Organisation simulée" value={org} set={assign}>
            {d.organizations.map((o: Item) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </Picker>
          <button
            className="primary"
            onClick={() => finish({ op: 'actor', actor: undefined, target: a.id, name, org })}
          >
            Enregistrer
          </button>
        </>
      )}
      {m.kind === 'reject' && (
        <>
          <p>
            {t.title} · {t.artist}
          </p>
          <Field label="Motif du refus (facultatif)" value={note} set={setNote} max={140} />
          <button className="danger" onClick={() => finish({ op: 'reject', reason: note })}>
            Confirmer le refus
          </button>
        </>
      )}
      {m.kind === 'note' && (
        <>
          <p>
            {t.title} · {t.artist}
          </p>
          <Field label="Consigne de mixage" rows={3} value={note} set={setNote} max={160} />
          <button className="primary" onClick={() => finish({ op: 'note', value: note })}>
            Enregistrer
          </button>
        </>
      )}
      {m.kind === 'moments' && <Moments sim={sim} actor={a} />}
      {m.kind === 'desk' && (
        <>
          <p>Horaires indicatifs calculés à partir des durées. Aucun son n’est diffusé.</p>
          <Desk sim={sim} a={a} full />
        </>
      )}
      {m.kind === 'track' && (
        <>
          <div className="pl-track">
            <Art track={t} />
            <span>
              <b>{t.title}</b>
              <small>{t.artist}</small>
            </span>
            <Badge track={t} />
          </div>
          <dl className="pl-detail">
            <dt>Identifiant</dt>
            <dd>
              <code>{t.id}</code>
            </dd>
            <dt>Auteur</dt>
            <dd>{actorOf(d, t.author).name}</dd>
            <dt>Organisation</dt>
            <dd>{d.organizations.find((o: Item) => o.id === actorOf(d, t.author).org)?.name}</dd>
            <dt>Proposition</dt>
            <dd>{new Date(t.submitted).toLocaleString('fr-FR')}</dd>
            <dt>Moment</dt>
            <dd>{momentOf(d, t.moment)?.name}</dd>
            <dt>Validation</dt>
            <dd>
              {t.decidedBy ? actorOf(d, t.decidedBy)?.name : d.roles[t.validator]?.label || 'Automatique'}
            </dd>
          </dl>
          {sim.session.log
            .filter((e: Item) => e.track === t.id || e.related === t.id)
            .map((e: Item) => (
              <div className="pl-history" key={e.id}>
                <time>{clock(e.at)}</time>
                <div>
                  <b>{e.label}</b>
                  <small>{e.who}</small>
                </div>
              </div>
            ))}
          <button
            className="secondary"
            onClick={() => {
              open(null)
              sim.selectMode('graph')
              sim.inspect(sim.session.log.filter((e: Item) => e.track === t.id).at(-1)?.id)
            }}
          >
            Voir dans le graphe
          </button>
        </>
      )}
      {m.kind === 'reset' && (
        <>
          <p>Les essais de ce contexte seront effacés. Aucun projet réel n’est modifié.</p>
          <button className="primary" onClick={sim.reset}>
            Réinitialiser les essais
          </button>
        </>
      )}
      {m.kind === 'portfolio' && (
        <>
          <Portfolio r={sim.resource} />
          <button className="primary" onClick={() => open(null)}>
            Revenir à la simulation
          </button>
        </>
      )}
      {sim.error && (
        <p role="alert" className="danger-text">
          {sim.error}
        </p>
      )}
    </Modal>
  )
}
