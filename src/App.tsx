import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Check, CircleAlert, LoaderCircle, X } from 'lucide-react'
import {
  api,
  type Catalog,
  type Project,
  type Panel,
  type Site,
  type Lang,
  type ProjectRow,
  type StudioContext,
  type Item,
  bindProject,
  notifyError,
  modelProject,
  autonomous,
  useAutonomous,
  linkTo,
} from './studio'
import { appendTrial, trialRecipe, restage, checkedTrial } from '../lib/trial.js'
import { configurePin, pinOf } from '../lib/instruments.js'
import { createNativeStore } from '../lib/native.js'
import { publicSite } from '../lib/model.js'
import { emptyManager } from '../lib/universes.js'
import { Editor } from './components/Editor'
import { OneHome, homePanels } from './components/OneHome'
import { Visitor, StudioPanels } from './contribution'
import { Spinner } from './components/Common'
import './viewer/visitor.css'

const query = new URLSearchParams(location.search)
const publicId = query.get('publication')
const requestedUnionTrial = query.get('unionTrial') || ''
const unionTrial = ['agenda', 'calendar', 'timeline'].includes(requestedUnionTrial) ? requestedUnionTrial : ''
const unionReturn = 'https://union-auth-preview.aime-union.pages.dev/plus'
const simulateMusic =
  query.get('simulation') === 'playlist' ||
  (query.get('instrument') === 'playlist' && query.get('demo') === '1')
const invitation = location.hash.startsWith('#invitation=') ? location.hash.slice(12) : ''
if (invitation) window.history.replaceState(null, '', location.pathname)

function InvitedReader() {
  const [site, setSite] = useState<Site | null>(null),
    [busy, start] = useState(false),
    [err, fail] = useState('')
  async function redeem() {
    start(true)
    try {
      const result = await api('/api/projects', 'POST', { action: 'redeem', token: invitation })
      setSite(result.site)
      document.title = result.site.content.name
    } catch (e) {
      fail(notifyError(e))
    } finally {
      start(false)
    }
  }
  if (site) return <Visitor site={site} />
  return (
    <main className="boot">
      <b>AIME ONE</b>
      <h1>Invitation en lecture seule</h1>
      {err ? (
        <p role="alert">{err}</p>
      ) : (
        <>
          <p>Cette invitation n’est utilisable qu’une fois. Le lien sera consommé à l’ouverture.</p>
          <button className="primary" disabled={busy} onClick={() => void redeem()}>
            {busy ? 'Ouverture…' : 'Ouvrir l’aperçu'}
          </button>
        </>
      )}
    </main>
  )
}

function PublicRelease({ id }: { id: string }) {
  const [site, setSite] = useState<Site | null>(null)
  const [issue, setIssue] = useState('')
  useEffect(() => {
    api('/api/projects?publication=' + encodeURIComponent(id))
      .then((d) => {
        setSite(d.site)
        document.title = d.site.content.name
      })
      .catch((e) => setIssue(e.message))
  }, [id])
  if (issue)
    return (
      <div className="boot">
        <CircleAlert />
        {issue}
      </div>
    )
  return site ? <Visitor site={site} /> : <Spinner fullscreen />
}

function Workspace() {
  const [studio] = useState<any>(() => createNativeStore())
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [rows, setRows] = useState<ProjectRow[]>([])
  const [current, setCurrent] = useState<Project | null>(null)
  const [trial, setTrial] = useState<{ base: Project; selected: string; comparing: boolean } | null>(null)
  const suspended = useRef<{ store: Item; panel: Panel; page: string; lang: Lang; light: boolean } | null>(null)
  const [simulationProject, setSimulationProject] = useState('')
  const returnTo = useRef<Panel>('home')
  const [failure, setFailure] = useState('')
  const unionStarted = useRef(false)
  const [unionIssue, setUnionIssue] = useState('')
  const [panel, setPanel] = useState<Panel>(
    simulateMusic
      ? 'simulation'
      : query.has('admin')
        ? 'health'
        : query.has('project')
          ? 'editor'
          : query.has('instrument')
            ? 'instruments'
            : 'home',
  )
  const [manager, setManager] = useState<Item>(() => emptyManager())
  const [selectedModel, pick] = useState('starter')
  const [page, setPage] = useState('accueil')
  const [lang, setLang] = useState<Lang>('fr')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [issue, setIssue] = useState('')
  const [publishDialog, setPublishDialog] = useState(false)
  const [edition, setEdition] = useState<'draft' | 'public'>('draft')
  const [generation, setGeneration] = useState(0)
  const [studioLight, setStudioLight] = useState(true)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setStudioLight(manager.theme === 'light' || (manager.theme === 'auto' && !media.matches))
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [manager.theme])
  const [preview, setPreview] = useState(false)
  const [dialog, setDialog] = useState<StudioContext['dialog']>(null)
  const [busyInit, setBusyInit] = useState(true)
  const saveRef = useRef<Promise<void> | null>(null)
  const saveTimer = useRef<number>(0)
  const version = useRef(0),
    savedVersion = useRef(0)
  const record = useRef<Project | null>(null)
  const activeSite = studio((s: any) => s.projects.find((p: any) => p.id === s.activeId)?.site)
  const projection = useMemo(() => {
    if (!catalog || !activeSite) return null
    try {
      return publicSite(activeSite, catalog.schemas)
    } catch {
      return null
    }
  }, [catalog, activeSite])
  const noticeTimer = useRef<number>(0)
  const notify = useCallback((text: string) => {
    setMessage(text)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setMessage(''), 3800)
  }, [])
  const refresh = useCallback(async () => {
    const data = await api('/api/projects')
    setRows(data)
    return data as ProjectRow[]
  }, [])

  async function manage(action: string, details: Item) {
    const method = action === 'register' ? 'POST' : action === 'uninstall' ? 'DELETE' : 'PUT'
    await api('/api/universes', method, { action, ...details })
    const reg = await api('/api/universes')
    setManager(reg)
  }
  useEffect(() => {
    if (!current) return
    const projectPanel = [
      'editor',
      'projects',
      'versions',
      'collections',
      'exports',
      'economy',
      'communications',
    ].includes(panel)
    const path = projectPanel
      ? '?project=' + encodeURIComponent(current.id)
      : panel === 'simulation'
        ? '?simulation=playlist'
        : panel === 'health'
          ? '?admin'
          : ''
    window.history.replaceState(null, '', linkTo(unionTrial ? '?unionTrial=' + encodeURIComponent(unionTrial) : trial ? '' : path))
    document.title = trial
      ? 'Essayer + · ' + trial.base.draft.content.name + ' — AIME ONE'
      : projectPanel
        ? `${current.draft.content.name} — AIME ONE`
        : panel === 'simulation'
          ? 'Playlist collaborative · Simulation — AIME ONE'
          : 'AIME ONE — Universal Creative Software'
  }, [panel, current?.id, trial?.base.id])

  function install(p: Project) {
    clearTimeout(saveTimer.current)
    version.current = 0
    savedVersion.current = 0
    record.current = p
    bindProject(studio, p)
    setCurrent(p)
    setIssue('')
    setDirty(false)
    setPreview(false)
    setPage('accueil')
    setLang('fr')
    setEdition('draft')
    setGeneration((n) => n + 1)
  }
  async function init() {
    setBusyInit(true)
    setFailure('')
    try {
      let cat
      try {
        cat = await api('/api/catalogue')
      } catch (error) {
        // A static host has no API. Never substitute a local project for a failed mutation.
        if (query.has('project') || autonomous) throw error
        useAutonomous()
        cat = await api('/api/catalogue')
      }
      const workspace = await api('/api/projects?workspace=1')
      setCatalog(cat)
      setManager(workspace.manager)
      setRows(workspace.projects)
      const id = new URLSearchParams(location.search).get('project')
      const first = workspace.projects.find((x: ProjectRow) => x.id === id && !x.archived)
      const example = cat.examples.concat(cat.models).find((x: Item) => x.id === id)
      const item = first
        ? await api('/api/projects?id=' + first.id)
        : modelProject(example || cat.models.find((m: Item) => m.id === 'starter'))
      if (id && !first && !example) {
        setPanel('home')
        notify('Projet inaccessible dans cet espace.')
      }
      install(item)
    } catch (e) {
      setFailure(notifyError(e))
    } finally {
      setBusyInit(false)
    }
  }
  const initial = useRef(false)
  useEffect(() => {
    if (!initial.current) {
      initial.current = true
      void init()
    }
  }, [])
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => {
      if (version.current !== savedVersion.current) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    const h = () => {
      if (document.visibilityState === 'hidden' && version.current !== savedVersion.current)
        void flush().catch(() => {})
    }
    window.addEventListener('beforeunload', f)
    document.addEventListener('visibilitychange', h)
    return () => {
      window.removeEventListener('beforeunload', f)
      document.removeEventListener('visibilitychange', h)
    }
  }, [])

  async function flush(): Promise<void> {
    if (suspended.current) return
    clearTimeout(saveTimer.current)
    if (saveRef.current) {
      await saveRef.current
      if (version.current !== savedVersion.current) return flush()
      return
    }
    if (!record.current || version.current === savedVersion.current) return
    const write = async () => {
      setSaving(true)
      try {
        while (version.current !== savedVersion.current) {
          const expected = version.current
          const old = record.current!
          const site = studio.getState().projects[0].site
          const result = old.model
            ? await api('/api/projects', 'POST', { action: 'fork', origin: old.origin, site })
            : await api('/api/projects', 'PUT', { action: 'save', id: old.id, revision: old.revision, site })
          record.current = { ...old, ...result, model: false }
          if (old.model)
            studio.setState((state: any) => ({
              activeId: result.id,
              projects: state.projects.map((p: Site) => ({ ...p, id: result.id })),
            }))
          const [updated] = await Promise.all([api('/api/projects?id=' + result.id), refresh()])
          record.current = updated
          setCurrent(updated)
          savedVersion.current = expected
        }
        setIssue('')
        setDirty(false)
      } catch (e) {
        setIssue(notifyError(e))
        throw e
      } finally {
        setSaving(false)
        saveRef.current = null
      }
    }
    saveRef.current = write()
    return saveRef.current
  }
  function changed() {
    if (suspended.current) return
    version.current += 1
    setDirty(true)
    clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void flush().catch(() => {})
    }, 650)
  }
  function edit(fn: (site: Site) => void) {
    studio.getState().editSite(fn)
    changed()
  }
  function history(redo: boolean) {
    const s = studio.getState()
    if (!(redo ? s.futureTrail : s.trail).length) return
    if (redo) s.redo()
    else s.undo()
    changed()
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (panel === 'simulation' || e.defaultPrevented || document.querySelector('dialog[open]')) return
      if (e.key === 'Escape' && preview) {
        setPreview(false)
        return
      }
      if (!(e.metaKey || e.ctrlKey)) return
      if (e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (suspended.current) {
          notify('Essai temporaire. Utilisez Valider pour confirmer l’installation.')
          return
        }
        void flush()
          .then(() => notify('Brouillon à jour'))
          .catch(() => {})
        return
      }
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,[contenteditable]')) return
      if (!preview && ['editor', 'collections'].includes(panel) && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        history(e.shiftKey || e.key.toLowerCase() === 'y')
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [panel, preview])
  async function action(work: () => Promise<void>) {
    if (pending) return
    setPending(true)
    try {
      await flush()
      await work()
    } catch (e) {
      notify(notifyError(e))
    } finally {
      setPending(false)
    }
  }
  function switchProject(id: string, destination: Panel = 'editor') {
    return action(async () => {
      const m = catalog!.models.concat(catalog!.examples).find((x) => x.id === id)
      const p = m ? modelProject(m) : await api('/api/projects?id=' + encodeURIComponent(id))
      install(p)
      setPanel(destination)
      setDialog(null)
    })
  }
  function simulatePlaylist(id = '') {
    // Finish only edits already requested by the owner before entering an isolated experiment.
    void action(async () => {
      returnTo.current = panel
      setSimulationProject(id === current?.id ? record.current!.id : id)
      setPanel('simulation')
    })
  }
  function focusTrial(id: string, site: Site, activate = false) {
    const item: Item | undefined = catalog!.instruments.concat(catalog!.designs).find((i) => i.id === id)
    const at =
      item?.view || id === 'causality'
        ? 'programmation'
        : id === 'collections'
          ? 'collection:events'
          : item?.page || 'accueil'
    const section =
      item?.block && at === 'accueil' && site.sections.find((b: Item) => b.page === at && b.kind === item.block)
    setPage(at)
    studio.getState().selectSection(section?.id || (at === 'accueil' ? 'hero' : 'page'))
    setTrial((old) => (old ? { ...old, selected: id, comparing: false } : old))
    if (activate && item?.view && site.style.program !== item.view) edit((s) => (s.style.program = item.view))
    if (activate && item?.tone && site.style.tone !== item.tone) edit((s) => (s.style.tone = item.tone))
  }
  async function beginTrial(r: Item, target: string) {
    await flush()
    const model = catalog!.examples.concat(catalog!.models).find((x) => x.id === target)
    const base: Project = model
      ? modelProject(model)
      : await api('/api/projects?id=' + encodeURIComponent(target))
    if (base.archived) throw Error('Ce projet est archivé.')
    const next =
      r.ready === false
        ? { ...structuredClone(base.draft), trialSteps: [{ kind: r.kind, id: r.id, version: r.version }] }
        : trial
          ? restage(base.draft, trialRecipe(activeSite), catalog, manager)
          : appendTrial(base.draft, r, catalog, manager)
    if (!suspended.current)
      suspended.current = { store: studio.getState(), panel, page, lang, light: studioLight }
    bindProject(studio, { ...base, draft: next })
    studio.getState().setNav(true)
    studio.getState().setInspector(true)
    setTrial({ base, selected: r.id, comparing: false })
    setLang((pinOf(next, 'multilingual')?.settings?.language || 'fr') as Lang)
    setDialog(null)
    setPanel('editor')
    setGeneration((n) => n + 1)
    focusTrial(r.id, next)
    if (r.id === 'playlist' && !trial) {
      setSimulationProject(target)
      returnTo.current = 'editor'
      setPanel('simulation')
    }
  }
  useEffect(() => {
    if (!unionTrial || !catalog || !current || busyInit || unionStarted.current) return
    unionStarted.current = true
    const tool = catalog.instruments.find((item) => item.id === unionTrial && item.ready !== false)
    const model = catalog.examples.find((item) => item.art === 'vows') || catalog.examples[0]
    if (!tool || !model) {
      setUnionIssue('Instrument ou démonstrateur indisponible.')
      return
    }
    void beginTrial(tool, model.id).catch((e) => setUnionIssue(notifyError(e)))
  }, [catalog, current, busyInit])

  function exitTrial() {
    const s = suspended.current
    if (!s) return
    studio.setState(s.store)
    setPanel(s.panel)
    setPage(s.page)
    setLang(s.lang)
    setStudioLight(s.light)
    setTrial(null)
    setDialog(null)
    setGeneration((n) => n + 1)
    suspended.current = null
  }
  async function commitTrial() {
    if (!trial || !suspended.current) return
    const { base } = trial
    const payload = { action: 'trial', approved: true, steps: trialRecipe(activeSite), site: activeSite }
    if (unionTrial) {
      if (!base.model || payload.steps.length !== 1 || payload.steps[0].kind !== 'instrument' ||
        payload.steps[0].id !== unionTrial) throw Error('Cet essai UNION accepte uniquement l’instrument initial sur un démonstrateur.')
      checkedTrial(base.draft, payload, catalog, manager)
      const step = payload.steps[0]
      // Return public instrument metadata only. Never return the Site, user context, settings or JWT.
      window.location.assign(unionReturn + '#proposition-one=' + encodeURIComponent(step.id + '@' + step.version))
      return
    }
    const result = base.model
      ? await api('/api/projects', 'POST', { ...payload, baseId: base.id })
      : await api('/api/projects', 'PUT', { ...payload, id: base.id, revision: base.revision })
    const [p] = await Promise.all([api('/api/projects?id=' + result.id), refresh()])
    suspended.current = null
    setTrial(null)
    install(p)
    setPanel('editor')
    if (p.draft.pages.some((x: Item) => x.id === page)) {
      setPage(page)
      studio.getState().selectSection(page === 'accueil' ? 'hero' : 'page')
    }
    notify(
      base.model
        ? 'Installation terminée sur une copie privée.'
        : 'Installation terminée. La version précédente est conservée.',
    )
  }
  async function create(body: any) {
    await flush()
    const response = await api('/api/projects', 'POST', body)
    const [p] = await Promise.all([api('/api/projects?id=' + response.id), refresh()])
    install(p)
    setDialog(null)
    setPanel('editor')
    if (body.action === 'resource') focusResource(body, p)
    notify('Nouveau brouillon créé')
  }
  function focusResource(payload: Item, project: Project) {
    if (payload.kind !== 'instrument' || payload.operation === 'uninstall') {
      setPanel('editor')
      return
    }
    if (payload.resource === 'playlist') {
      returnTo.current = 'editor'
      setSimulationProject(project.id)
      setPanel('simulation')
      return
    }
    const instrument = catalog!.instruments.find((i) => i.id === payload.resource)
    const pageId = instrument?.view ? 'programmation' : instrument?.page
    if (pageId) {
      setPage(pageId)
      studio.getState().selectSection('page')
    }
    if (instrument?.block && !pageId) {
      const b = project.draft.sections.find((s: Item) => s.kind === instrument.block)
      if (b) {
        setPage(b.page)
        studio.getState().selectSection(b.id)
      }
    }
    setPanel(
      payload.resource === 'communication'
        ? 'communications'
        : payload.resource === 'collections'
          ? 'collections'
          : 'editor',
    )
  }
  async function command(payload: Item, target?: string) {
    await flush()
    let p = record.current!
    if (target && target !== p.id) p = await api('/api/projects?id=' + encodeURIComponent(target))
    if (p.model) {
      const r = await api('/api/projects', 'POST', { action: 'fork', origin: p.origin, site: p.draft })
      const [fork] = await Promise.all([api('/api/projects?id=' + r.id), refresh()])
      p = fork
      install(p)
    }
    const response = await api('/api/projects', 'PUT', { ...payload, id: p.id, revision: p.revision })
    const [latest] = await Promise.all([api('/api/projects?id=' + p.id), refresh()])
    if (['revert', 'resource', 'instrument'].includes(payload.action)) {
      install(latest)
      if (payload.action !== 'revert') focusResource(payload, latest)
    } else {
      record.current = latest
      setCurrent(latest)
    }
    return response
  }
  function publish(remove = false) {
    void action(async () => {
      let p = record.current!
      if (p.model) {
        const r = await api('/api/projects', 'POST', { action: 'fork', origin: p.origin, site: p.draft })
        await refresh()
        p = await api('/api/projects?id=' + r.id)
        record.current = p
        setCurrent(p)
      }
      const response = await api('/api/projects', 'PUT', {
        action: remove ? 'withdraw' : 'publish',
        id: p.id,
        revision: p.revision,
      })
      record.current = { ...p, ...response }
      const [fresh] = await Promise.all([api('/api/projects?id=' + p.id), refresh()])
      record.current = fresh
      setCurrent(fresh)
      setPublishDialog(false)
      setEdition(remove ? 'draft' : 'public')
      notify(
        autonomous
          ? remove
            ? 'Version locale retirée.'
            : 'Version locale conservée.'
          : remove
            ? 'Publication de recette retirée'
            : `Version ${fresh.edition} publiée en recette`,
      )
    })
  }
  if (busyInit) return <Spinner fullscreen />
  if (failure || !catalog || !current || !activeSite)
    return (
      <div className="boot">
        <CircleAlert size={28} />
        <h1>Ouverture d’AIME ONE impossible</h1>
        <p>{failure}</p>
        <button className="primary" onClick={() => void init()}>
          Réessayer
        </button>
        {!autonomous && (
          <a className="secondary" href="/?autonome=1">
            Ouvrir la démonstration autonome
          </a>
        )}
      </div>
    )
  const ctx: StudioContext = {
    beginTrial,
    trial: trial
      ? {
          ...trial,
          unionPilot: Boolean(unionTrial),
          exit: exitTrial,
          commit: commitTrial,
          compare: () => setTrial((s) => (s ? { ...s, comparing: !s.comparing } : s)),
          add: (r) => {
            const next = appendTrial(activeSite, r, catalog, manager)
            edit((s) => Object.assign(s, next))
            focusTrial(r.id, next)
          },
          focus: (id) => focusTrial(id, activeSite, true),
        }
      : undefined,
    store: studio,
    site: activeSite,
    catalog,
    current: trial?.base || current,
    manager,
    manage,
    command,
    selectedModel,
    pickModel: (id) => {
      pick(id)
      setDialog('create')
    },
    rows,
    refresh,
    install,
    edit,
    history,
    flush,
    switchProject,
    create,
    publish,
    notify,
    dirty,
    saving,
    pending,
    panel,
    setPanel: trial
      ? (change) => {
          const next = typeof change === 'function' ? change(panel) : change
          if (['editor', 'collections', 'communications', 'simulation'].includes(next)) setPanel(next)
          else notify('Quittez l’essai pour changer d’espace.')
        }
      : setPanel,
    simulationProject,
    simulatePlaylist,
    endSimulation: (settings?: Item) => {
      if (trial && settings && pinOf(activeSite, 'playlist'))
        edit((s) =>
          configurePin(
            s,
            catalog.instruments.find((i) => i.id === 'playlist')!,
            settings,
          ),
        )
      setPanel(trial ? 'editor' : returnTo.current)
    },
    dialog,
    setDialog,
    lang,
    setLang,
    page,
    setPage,
    studioLight,
    setStudioLight: (updater) => {
      const light = typeof updater === 'function' ? updater(studioLight) : updater
      setStudioLight(light)
      if (!trial) void manage('theme', { value: light ? 'light' : 'dark' }).catch((e) => notify(notifyError(e)))
    },
    setPreview: () => {
      setEdition('draft')
      setPreview(true)
    },
    showPublish: () => setPublishDialog(true),
  }
  const authorized = projection || publicSite(trial?.base.draft || current.draft, catalog.schemas)
  const release = !current.model
    ? current.published
    : !dirty && current.id !== 'starter'
      ? current.published
      : null
  return (
    <div className={'workshop ' + (studioLight ? 'light' : '')}>
      {unionTrial && <div className="trial-banner">
        Essai UNION · Démonstrateur ONE · Aucun accès aux données UNION · Retour d’une proposition uniquement
        {unionIssue && <span role="alert"> · {unionIssue}</span>}
        {' · '}<a href={unionReturn}>Retour à UNION</a>
      </div>}
      {autonomous && homePanels.includes(panel) && (
        <div className="trial-banner">Démo autonome · Données locales · UNION non connecté</div>
      )}
      {preview ? (
        <div className="preview-shell">
          <div className="preview-strip">
            <button className="subtle" onClick={() => setPreview(false)}>
              <ArrowLeft size={16} />
              <span>Éditeur</span>
            </button>
            <div className="switch">
              <button aria-pressed={edition === 'draft'} onClick={() => setEdition('draft')}>
                Brouillon
              </button>
              <button
                aria-pressed={edition === 'public'}
                disabled={!release}
                onClick={() => setEdition('public')}
              >
                {current.model ? 'Modèle' : `Publié${release ? ' · v' + current.edition : ''}`}
              </button>
            </div>
            <button aria-label="Fermer l’aperçu" className="icon" onClick={() => setPreview(false)}>
              <X />
            </button>
          </div>
          <div className="preview-scroll">
            <Visitor
              key={generation + edition}
              site={edition === 'public' && release ? release : authorized}
              initialLang={lang}
              initialPage={page}
            />
          </div>
        </div>
      ) : homePanels.includes(panel) ? (
        <>
          <OneHome ctx={ctx} />
          {dialog && <StudioPanels ctx={ctx} site={authorized} release={release} />}
        </>
      ) : (
        <>
          <Editor key={generation} ctx={ctx} site={authorized} />
          <StudioPanels ctx={ctx} site={authorized} release={release} />
        </>
      )}
      {publishDialog && (
        <PublishDialog
          busy={pending}
          hasRelease={!current.model && !!release}
          next={current.edition + 1}
          count={Object.keys(catalog.schemas).reduce((acc, k) => acc + authorized.content[k].length, 0)}
          close={() => setPublishDialog(false)}
          publish={publish}
        />
      )}
      {issue && (
        <div role="alert" className="save-error">
          <CircleAlert size={17} />
          <span>{issue}</span>
          <button onClick={() => void flush().catch(() => {})}>Réessayer</button>
          <button
            onClick={() => {
              if (confirm('Abandonner les modifications non enregistrées et recharger la version serveur ?')) {
                savedVersion.current = version.current
                void init()
              }
            }}
          >
            Recharger
          </button>
        </div>
      )}
      {pending && (
        <div className="waiting">
          <LoaderCircle className="spin" size={22} />
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          <Check size={16} />
          {message}
        </div>
      )}
    </div>
  )
}

function PublishDialog({
  busy,
  hasRelease,
  next,
  count,
  close,
  publish,
}: {
  busy: boolean
  hasRelease: boolean
  next: number
  count: number
  close: () => void
  publish: (remove?: boolean) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog className="dialog" ref={ref} onCancel={close}>
      <div className="dialog-body stack">
        <div className="flex items-center justify-between">
          <span className="cap">Publication · Recette</span>
          <button className="icon" onClick={close} aria-label="Fermer">
            <X />
          </button>
        </div>
        <h2>Publier la version {next} ?</h2>
        <p>{count} fiches visibles. Les archives, notes internes, contacts et fiches privées sont exclus.</p>
        <p>
          {autonomous
            ? 'La version restera dans ce navigateur. Elle permettra les exports sans mise en ligne.'
            : 'La copie sera accessible à toute personne ayant le lien de recette. Le site de production ne sera pas modifié.'}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          {hasRelease && (
            <button className="danger mr-auto" disabled={busy} onClick={() => publish(true)}>
              Retirer la publication
            </button>
          )}
          <button className="secondary" onClick={close}>
            Annuler
          </button>
          <button disabled={busy} className="primary" onClick={() => publish()}>
            {autonomous ? 'Figer la version locale' : 'Publier en recette'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
export default function App() {
  return invitation ? <InvitedReader /> : publicId ? <PublicRelease id={publicId} /> : <Workspace />
}
