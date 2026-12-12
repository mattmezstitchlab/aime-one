import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BedDouble,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Cloud,
  Compass,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  File,
  FilePlus2,
  FlaskConical,
  FolderOpen,
  History,
  Grid2X2,
  Home,
  Image,
  Layers,
  LayoutGrid,
  List,
  ListMusic,
  Map,
  MapPin,
  Menu,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelBottom,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PanelsTopLeft,
  Plus,
  Printer,
  Redo2,
  Search,
  Settings,
  Shapes,
  Smartphone,
  SquareDashed,
  Sun,
  Tablet,
  Type,
  Undo2,
  Upload,
  Wallet,
  X,
  Maximize,
  Minimize,
  Copy,
  Film,
  Palette,
  Trash2,
  LoaderCircle,
  type LucideIcon,
} from 'lucide-react'
import { type Item, type Panel, type StudioContext, type Site, origin, uid } from '../studio'
import { entries, langues, local, mediaUrl, sections, text, title } from '../../lib/model.js'
import { Visitor } from '../viewer/Visitor'
import { disabled, blockInstruments, managedPages } from '../../lib/instruments.js'
import { Field, Range, CheckField, Modal, LangSwitch } from './Common'
import { Wordmark } from './OneHome'
import { ProjectInstruments } from './UniverseManager'
import { ResourceDemo } from './Capabilities'
import { TrialPreview } from './Trial'
import { PlaylistAI, PlaylistME, PlaylistStage, PlaylistModal, SimulationBar, usePlaylist } from './Playlist'
import { TrialBar, TrialContext, TrialFoot, TrialModal, TrialTools, Comparison, trialSelection } from './Trial'
import { autonomous } from '../studio'

const icons: Record<string, LucideIcon> = {
  accueil: Home,
  territoire: MapPin,
  carte: Map,
  sejours: BedDouble,
  programmation: CalendarDays,
  header: Menu,
  hero: Image,
  footer: PanelBottom,
  intent: Search,
  dial: Sun,
  discovery: Compass,
  gallery: Grid2X2,
  'territory-grid': LayoutGrid,
  'programme-preview': CalendarDays,
  'places-list': List,
  simulator: Wallet,
  map: Map,
  text: Type,
}
const canonical: Record<string, string> = {
  header: 'Navigation',
  hero: 'Hero',
  footer: 'Pied de page',
  site: 'Réglages du site',
  page: 'Page',
}
const adminIds = ['health', 'registry', 'lab', 'docs', 'system']
function Line({
  icon: Icon,
  label,
  end,
  onClick,
  selected = false,
}: {
  icon: LucideIcon
  label: string
  end?: ReactNode
  onClick: () => void
  selected?: boolean
}) {
  return (
    <button className={'menu-line ' + (selected ? 'chosen' : '')} onClick={onClick}>
      <Icon size={16} />
      <span>{label}</span>
      {end}
    </button>
  )
}
function Topbar({ ctx }: { ctx: StudioContext }) {
  const studio = ctx.store
  const [menu, setMenu] = useState('')
  const canUndo = studio((s: any) => s.trail.length > 0),
    canRedo = studio((s: any) => s.futureTrail.length > 0)
  const choose = (k: string) => setMenu((m) => (k === m ? '' : k))
  const go = (panel: Panel) => {
    setMenu('')
    ctx.setPanel(panel)
  }
  const model =
    ctx.catalog.examples.find((x) => x.id === ctx.current.id) ||
    ctx.catalog.models.find((x) => x.id === ctx.current.origin)!
  const name = ctx.current.model ? model.name : ctx.site.content.name
  const dropdown = (key: string, child: ReactNode) =>
    menu === key && (
      <div className={'pop-menu pop-' + key} onClick={() => setMenu('')}>
        {child}
      </div>
    )
  const historyButtons = (
    <>
      <button
        className="icon"
        disabled={!canUndo}
        onClick={() => ctx.history(false)}
        aria-label="Annuler"
        title="Annuler · Ctrl Z"
      >
        <Undo2 />
      </button>
      <button
        className="icon"
        disabled={!canRedo}
        onClick={() => ctx.history(true)}
        aria-label="Rétablir"
        title="Rétablir · Ctrl Maj Z"
      >
        <Redo2 />
      </button>
    </>
  )
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu('')
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <header className="studio-header">
      {menu && <div className="click-out" onClick={() => setMenu('')} />}
      <div className="flex items-center min-w-0">
        <div className="anchor flex items-center">
          <button
            className="brand one-link"
            title="Accueil"
            aria-label="Accueil AIME ONE"
            onClick={() => go('home')}
          >
            <Wordmark />
          </button>
          <button
            className="icon mini"
            aria-label="Menu AIME ONE"
            title="Menu AIME ONE"
            aria-expanded={menu === 'brand'}
            onClick={() => choose('brand')}
          >
            <ChevronDown size={14} />
          </button>
          {dropdown(
            'brand',
            <>
              <div className="menu-label">AIME ONE</div>
              <Line label="Accueil" icon={Home} onClick={() => go('home')} />
              <Line label="Universe Manager" icon={Shapes} onClick={() => go('universes')} />
              <Line label="Réglages et licences" icon={Settings} onClick={() => go('settings')} />
              <Line label="Projets et instances" icon={FolderOpen} onClick={() => go('projects')} />
              <Line label="AIME Admin" icon={PanelsTopLeft} onClick={() => go('health')} />
              <Line icon={BookOpen} label="Sources et documentation" onClick={() => go('docs')} />
              <Line
                icon={ctx.studioLight ? Moon : Sun}
                label={ctx.studioLight ? 'Mode sombre' : 'Mode clair'}
                onClick={() => ctx.setStudioLight((v) => !v)}
              />
              <hr />
              <div className="menu-label">AIME · Site d’origine</div>
              <a className="menu-line" href={origin} target="_blank" rel="noreferrer">
                <Home size={16} />
                <span>Accueil commercial</span>
                <ExternalLink size={13} />
              </a>
              {ctx.catalog.models
                .filter((m) => m.offer)
                .sort((a, b) => a.offer.localeCompare(b.offer))
                .map((m) => (
                  <a
                    className="menu-line"
                    key={m.id}
                    href={origin + '/offres/' + m.offer}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SquareDashed size={16} />
                    <span>AIME {m.offer[0].toUpperCase() + m.offer.slice(1)}</span>
                    <ExternalLink size={13} />
                  </a>
                ))}
              <a className="menu-line" href={origin + '/studio'} target="_blank" rel="noreferrer">
                <PanelsTopLeft size={16} />
                <span>Studio d’origine</span>
                <ExternalLink size={13} />
              </a>
            </>,
          )}
        </div>
        <div className="rule-v logo-rule" />
        <div className="anchor project-anchor">
          <button className="project-pick" onClick={() => choose('project')} aria-label={'Projet : ' + name}>
            <span className="truncate">{name}</span>
            <ChevronDown size={15} />
          </button>
          {dropdown(
            'project',
            <>
              <Line label="Tous les projets" icon={FolderOpen} onClick={() => go('projects')} />
              <Line label="Nouveau projet" icon={FilePlus2} onClick={() => ctx.setDialog('create')} />
              <Line label="Dupliquer" icon={Copy} onClick={() => ctx.setDialog('clone')} />
              <Line label="Versions et partage" icon={History} onClick={() => go('versions')} />
              <Line label="Importer" icon={Upload} onClick={() => ctx.setDialog('import')} />
              <hr />
              <div className="menu-label">Modèles · AIME ONE</div>
              {ctx.catalog.models.map((m) => (
                <button className="menu-line" key={m.id} onClick={() => void ctx.switchProject(m.id)}>
                  {m.site.hero.frames[0] ? (
                    <img alt="" src={mediaUrl(m.site.hero.frames[0].id)} />
                  ) : (
                    <File size={19} />
                  )}
                  <span>{m.name}</span>
                  {ctx.current.id === m.id && <Check size={14} />}
                </button>
              ))}
              {ctx.rows.some((r) => !r.archived) && (
                <>
                  <hr />
                  <div className="menu-label">Mes instances</div>
                  {ctx.rows
                    .filter((row) => !row.archived)
                    .map((r) => (
                      <Line
                        key={r.id}
                        label={r.name}
                        icon={File}
                        selected={r.id === ctx.current.id}
                        onClick={() => void ctx.switchProject(r.id)}
                      />
                    ))}
                </>
              )}
            </>,
          )}
        </div>
        <button
          className="state-badge"
          onClick={() => go('projects')}
          title={
            ctx.saving
              ? 'Enregistrement…'
              : ctx.current.model
                ? 'Modèle en recette · Une instance sera créée à la première modification'
                : 'Brouillon · Enregistrement en recette'
          }
        >
          {ctx.saving ? <LoaderCircle size={12} className="spin" /> : <i />}Brouillon
        </button>
      </div>
      <nav className="workspace-nav" aria-label="Espace de travail">
        <button className={ctx.panel === 'editor' ? 'on' : ''} onClick={() => go('editor')}>
          <PanelsTopLeft />
          Éditeur
        </button>
        <button className={ctx.panel === 'collections' ? 'on' : ''} onClick={() => go('collections')}>
          <Database />
          Collections
        </button>
        <div className="anchor">
          <button
            className={menu === 'tools' || !['editor', 'collections'].includes(ctx.panel) ? 'on' : ''}
            onClick={() => choose('tools')}
          >
            <Shapes />
            Outils
            <ChevronDown size={13} />
          </button>
          {dropdown(
            'tools',
            <>
              <Line
                icon={ListMusic}
                label="Simulation multi-acteurs"
                onClick={() => ctx.simulatePlaylist(ctx.current.id)}
              />
              {!disabled(ctx.site, 'communication') && (
                <Line icon={Printer} label="Communication Studio" onClick={() => go('communications')} />
              )}
              {!disabled(ctx.site, 'simulator') && (
                <Line icon={Wallet} label="Simulateur économique" onClick={() => go('economy')} />
              )}
              <Line icon={Download} label="Exports" onClick={() => go('exports')} />
              <Line icon={History} label="Versions et partage" onClick={() => go('versions')} />
              <Line icon={Shapes} label="Instruments" onClick={() => go('instruments')} />
              <hr />
              <Line icon={FolderOpen} label="Instances" onClick={() => go('projects')} />
              <Line icon={FlaskConical} label="Laboratoire" onClick={() => go('lab')} />
              <Line icon={Palette} label="Design System" onClick={() => go('system')} />
              <Line icon={Activity} label="System Health" onClick={() => go('health')} />
              <Line icon={BookOpen} label="Sources et tests" onClick={() => go('docs')} />
            </>,
          )}
        </div>
      </nav>
      <div className="header-actions flex items-center justify-end">
        <div className="history-buttons">{historyButtons}</div>
        <div className="rule-v history-rule" />
        <button
          title="Exporter"
          aria-label="Exporter"
          className="icon export-top"
          onClick={() => go('exports')}
        >
          <Download />
        </button>
        <button
          className="preview-button"
          aria-label="Aperçu"
          title="Aperçu interactif"
          onClick={() => {
            go('editor')
            ctx.setPreview()
          }}
        >
          <Eye size={17} />
          <span>Aperçu</span>
        </button>
        <button className="primary publish" onClick={ctx.showPublish}>
          {autonomous ? 'Figer' : 'Publier'} <ArrowUpRight size={16} />
        </button>
      </div>
    </header>
  )
}

type Side = 'left' | 'right'

export function Editor({ ctx, site }: { ctx: StudioContext; site: Site }) {
  const studio = ctx.store
  const sim = usePlaylist(ctx)
  const trying = ctx.trial
  const [toolsTab, showTools] = useState(!!trying)
  const [contextTab, showContext] = useState(!!trying)
  const resource = trying ? trialSelection(ctx) : undefined
  const trialKey =
    resource?.id +
    '-' +
    ctx.site.style.program +
    '-' +
    ctx.site.style.tone +
    '-' +
    JSON.stringify(ctx.site.library?.instruments?.find((i: Item) => i.id === resource?.id)?.settings)
  const hidden = ctx.panel !== 'editor' && !sim.active
  const ref = useRef<HTMLDivElement>(null)
  const workspace = useRef<HTMLElement>(null)
  const [panel, setSidePanel] = useState<Side | ''>('')
  const [identity, setIdentity] = useState(false)
  const [widths, setWidths] = useState<Partial<Record<Side, number>>>({})
  const [size, measure] = useState({ width: window.innerWidth, left: 0, right: 0 })
  const narrow = size.width < 1030
  const aiOpen = studio((s: any) => s.navOpen)
  const meOpen = studio((s: any) => s.inspectorOpen)
  const room = Math.floor((size.width - 480) / 8) * 4
  const maxWidth = { left: Math.min(440, room - 16), right: Math.min(496, room + 16) }
  useEffect(() => {
    const body = workspace.current!
    const left = body.querySelector<HTMLElement>('.left-pane')!
    const right = body.querySelector<HTMLElement>('.right-pane')!
    const observer = new ResizeObserver(() =>
      measure({ width: body.clientWidth, left: left.offsetWidth, right: right.offsetWidth }),
    )
    for (const node of [body, left, right]) observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const [expanded, setExpanded] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [modal, setModal] = useState('')
  const [styleTab, setStyleTab] = useState(false)
  const [newName, setNewName] = useState('')
  const [drag, setDrag] = useState('')
  useEffect(() => {
    setSidePanel('')
    setModal('')
    setExpanded(false)
  }, [sim.active])
  const selected = studio((s: any) => s.selectedSectionId) || 'hero'
  const device = studio((s: any) => s.breakpoint)
  useEffect(() => {
    if (!trying || sim.active || trying.comparing) return
    const f = requestAnimationFrame(() => {
      const block = resource?.block && ref.current?.querySelector(`[data-block="${CSS.escape(selected)}"]`)
      if (block && ctx.page === 'accueil') block.scrollIntoView({ block: 'start' })
      else ref.current?.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(f)
  }, [trialKey, sim.active, trying?.comparing])
  const page = ctx.site.pages.find((p: Item) => p.id === ctx.page) || ctx.site.pages[0]
  const inactivePage = disabled(ctx.site, managedPages[page.id as keyof typeof managedPages])
  const inactiveBlock = (kind: string) =>
    disabled(ctx.site, blockInstruments[kind as keyof typeof blockInstruments])
  const blocks = ctx.site.sections.filter((b: Item) => b.page === page.id)
  const nodes: Item[] = [
    { id: 'header', kind: 'header', visible: ctx.site.style.nav },
    ...(page.id === 'accueil'
      ? [{ id: 'hero', kind: 'hero', visible: ctx.site.hero.visible }]
      : [{ id: 'page', kind: 'page', name: text(page.name, ctx.lang), visible: page.visible }]),
    ...blocks,
    { id: 'footer', kind: 'footer', visible: ctx.site.style.footer },
  ]
  const select = (id: string, scroll = true) => {
    studio.getState().selectSection(id)
    showContext(false)
    setIdentity(false)
    setSidePanel(narrow ? 'right' : '')
    if (scroll)
      window.setTimeout(() => {
        const node = ref.current?.querySelector(`[data-block="${CSS.escape(id)}"]`) as HTMLElement | null
        if (id === 'hero' || id === 'header' || id === 'site' || id === 'page')
          ref.current?.scrollTo({ top: 0, behavior: 'smooth' })
        else if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }, 40)
  }
  const changePage = (id: string) => {
    ctx.setPage(id)
    setSidePanel('')
    setIdentity(false)
    studio.getState().selectSection(id === 'accueil' ? 'hero' : 'page')
    ref.current?.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!ctx.site.pages.some((p: Item) => p.id === ctx.page)) changePage('accueil')
    if (selected !== 'site' && selected !== 'page' && !nodes.some((n) => n.id === selected))
      studio.getState().selectSection(page.id === 'accueil' ? 'hero' : 'page')
  }, [ctx.site])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setSidePanel('')
        setExpanded(false)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  function toggle(b: Item) {
    ctx.edit((s) => {
      if (b.id === 'hero') s.hero.visible = !s.hero.visible
      else if (b.id === 'header') s.style.nav = !s.style.nav
      else if (b.id === 'footer') s.style.footer = !s.style.footer
      else {
        const v =
          b.id === 'page'
            ? s.pages.find((p: Item) => p.id === page.id)
            : s.sections.find((p: Item) => p.id === b.id)
        v.visible = !v.visible
      }
    })
  }
  function reorder(id: string, target: string) {
    if (!id || id === target) return
    ctx.edit((s) => {
      const from = s.sections.findIndex((b: Item) => b.id === id),
        to = s.sections.findIndex((b: Item) => b.id === target)
      if (from >= 0 && to >= 0) s.sections.splice(to, 0, s.sections.splice(from, 1)[0])
    })
  }
  function addBlock(kind: string) {
    const id = uid()
    ctx.edit((s) =>
      s.sections.push({
        id,
        kind,
        page: page.id,
        visible: true,
        name: sections[kind as keyof typeof sections],
        body: '',
        heading: '',
        limit: 5,
      }),
    )
    setModal('')
    select(id)
  }
  function addPage() {
    if (!newName.trim()) return
    const id = uid()
    ctx.edit((s) => s.pages.push({ id, name: newName.trim(), slug: id, visible: true, body: '', children: [] }))
    changePage(id)
    setNewName('')
    setModal('')
    setSidePanel(narrow ? 'right' : '')
  }
  function paneHeading(side: Side, open: boolean) {
    const left = side === 'left'
    const code = left ? 'AI' : 'ME'
    const Toggle = left ? (open ? PanelLeftClose : PanelLeftOpen) : open ? PanelRightClose : PanelRightOpen
    const action = `${open ? 'Replier' : 'Déplier'} le panneau ${code}`
    return (
      <button
        className="pane-toggle"
        aria-label={action}
        title={action}
        aria-expanded={open}
        onClick={() => (left ? studio.getState().setNav(!open) : studio.getState().setInspector(!open))}
      >
        <span className="zone-title">
          <b>{code}</b>
          <span>—</span> {left ? 'AIME ONE' : 'UNION'}
        </span>
        {!left && open && <small>Projet local</small>}
        <Toggle size={17} />
      </button>
    )
  }
  function divider(side: Side) {
    const left = side === 'left'
    const min = left ? 200 : 248
    const max = maxWidth[side]
    const resize = (px?: number) =>
      setWidths((w) => ({
        ...w,
        [side]: px === undefined ? undefined : Math.max(min, Math.min(max, Math.round(px / 4) * 4)),
      }))
    return (
      <div
        className={'pane-divider ' + side}
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={'Redimensionner le panneau ' + (left ? 'AI' : 'ME')}
        aria-controls={'pane-' + side}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={size[side]}
        aria-valuetext={`${size[side]} pixels`}
        title="Glisser ou utiliser les flèches pour redimensionner · Double-clic pour réinitialiser"
        onPointerDown={(e) => {
          if (e.button === 0) e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          const rect = workspace.current!.getBoundingClientRect()
          resize(left ? e.clientX - rect.left : rect.right - e.clientX)
        }}
        onDoubleClick={() => resize()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            resize(size[side] + ((e.key === 'ArrowRight') === left ? 12 : -12))
          else if (e.key === 'Home') resize(min)
          else if (e.key === 'End') resize(max)
          else if (e.key === 'Enter') resize()
          else return
          e.preventDefault()
        }}
      />
    )
  }
  const contextTitle = (id: string) => {
    const node = nodes.find((n) => n.id === id)
    const Icon = icons[node?.kind] || Settings
    return (
      <div className="prop-title">
        <Icon size={17} />
        <h2>{node?.name || canonical[id] || 'Section'}</h2>
      </div>
    )
  }
  return (
    <>
      {sim.active ? (
        <SimulationBar
          sim={sim}
          home={
            <button
              className="brand one-link"
              aria-label="Accueil AIME ONE"
              onClick={() => (trying ? ctx.endSimulation() : ctx.setPanel('home'))}
            >
              <Wordmark />
            </button>
          }
        />
      ) : trying ? (
        <TrialBar ctx={ctx} open={setModal} />
      ) : (
        <Topbar ctx={ctx} />
      )}
      <main
        ref={workspace}
        className={'studio-body ' + (expanded && !narrow ? 'enlarged ' : '') + (hidden ? 'behind' : '')}
        style={
          {
            '--ai-size': !aiOpen
              ? '48px'
              : widths.left
                ? `${Math.min(widths.left, maxWidth.left)}px`
                : undefined,
            '--me-size': !meOpen
              ? '48px'
              : widths.right
                ? `${Math.min(widths.right, maxWidth.right)}px`
                : undefined,
          } as CSSProperties
        }
        aria-hidden={hidden}
        inert={hidden}
      >
        <nav className="zone-switch" aria-label="Panneaux de l’éditeur">
          <button
            data-zone="ai"
            aria-controls="pane-left"
            aria-label="AI — AIME ONE"
            aria-pressed={panel === 'left'}
            onClick={() => setSidePanel('left')}
          >
            <b>AI</b> AIME ONE
          </button>
          <button
            data-zone="plus"
            aria-controls="pane-stage"
            aria-label="+ — Simulation et composition"
            aria-pressed={!panel}
            onClick={() => setSidePanel('')}
          >
            <b>+</b> Simulation
          </button>
          <button
            data-zone="me"
            aria-controls="pane-right"
            aria-label="ME — UNION"
            aria-pressed={panel === 'right'}
            onClick={() => setSidePanel('right')}
          >
            <b>ME</b> UNION
          </button>
        </nav>
        {narrow && panel && <div className="mobile-out" onClick={() => setSidePanel('')} />}
        <aside
          id="pane-left"
          aria-label="AI — AIME ONE"
          inert={narrow && panel !== 'left'}
          className={
            'left-pane pane ' + (panel === 'left' ? 'shown ' : '') + (!aiOpen && !narrow ? 'folded' : '')
          }
        >
          {paneHeading('left', aiOpen)}
          {sim.active ? (
            <PlaylistAI sim={sim} showCenter={() => setSidePanel('')} />
          ) : (
            <>
              <div className={trying ? 'tabs trial-tabs' : 'tabs'}>
                {trying && (
                  <button
                    aria-pressed={toolsTab}
                    className={toolsTab ? 'active' : ''}
                    onClick={() => showTools(true)}
                  >
                    Essai
                  </button>
                )}
                <button
                  aria-pressed={!toolsTab && !styleTab}
                  className={!toolsTab && !styleTab ? 'active' : ''}
                  onClick={() => {
                    showTools(false)
                    setStyleTab(false)
                  }}
                >
                  Structure
                </button>
                <button
                  aria-pressed={!toolsTab && styleTab}
                  className={!toolsTab && styleTab ? 'active' : ''}
                  onClick={() => {
                    showTools(false)
                    setStyleTab(true)
                  }}
                >
                  Apparence
                </button>
              </div>
              {trying && toolsTab && <TrialTools ctx={ctx} open={setModal} />}
              {!toolsTab && styleTab && (
                <div className="prop-scroll nice-scroll" key={selected}>
                  <div className="prop-head">{contextTitle(selected)}</div>
                  <Appearance ctx={ctx} selected={selected} blocks={blocks} reorder={reorder} />
                </div>
              )}
              <div hidden={styleTab || toolsTab} className="rail-content nice-scroll">
                <div className="rail-section rail-new">
                  <Line icon={Shapes} label="Composants" onClick={() => setModal('block')} />
                  <Line
                    icon={PanelsTopLeft}
                    label="Instruments"
                    onClick={() => setModal('library')}
                    end={<ChevronRight size={14} />}
                  />
                  {(!trying || ctx.site.trialSteps.some((x: Item) => x.id === 'playlist')) && (
                    <Line
                      icon={ListMusic}
                      label="Simuler la playlist"
                      onClick={() => ctx.simulatePlaylist(ctx.current.id)}
                      end={<ChevronRight size={14} />}
                    />
                  )}
                </div>
                <div className="rail-section">
                  <div className="rail-head">
                    <h2>Pages</h2>
                    <div className="flex">
                      <button
                        className="icon mini"
                        aria-label="Ajouter une page"
                        title="Ajouter une page"
                        onClick={() => setModal('page')}
                      >
                        <Plus />
                      </button>
                      <button
                        className="icon mini mobile-toggle"
                        onClick={() => setSidePanel('')}
                        aria-label="Fermer"
                      >
                        <X />
                      </button>
                    </div>
                  </div>
                  {ctx.site.pages.map((p: Item) => {
                    const I = icons[p.id] || File
                    const active = page.id === p.id
                    return (
                      <div
                        className={
                          'rail-row page-row ' + (active ? 'current' : '') + (!p.visible ? ' dim' : '')
                        }
                        key={p.id}
                      >
                        <button className="rail-main" onClick={() => changePage(p.id)}>
                          <I />
                          <span>{text(p.name, ctx.lang)}</span>
                        </button>
                        <button
                          className="icon mini page-more"
                          aria-label={'Options : ' + text(p.name)}
                          title="Options de la page"
                          onClick={() => {
                            changePage(p.id)
                            select('page')
                          }}
                        >
                          {p.visible ? <MoreHorizontal /> : <EyeOff />}
                        </button>
                      </div>
                    )
                  })}
                </div>
                <div className="rail-section blocks">
                  <div className="rail-head">
                    <h2>Sections</h2>
                    <button
                      className="icon mini"
                      title="Ajouter une section"
                      aria-label="Ajouter une section"
                      onClick={() => setModal('block')}
                    >
                      <Plus />
                    </button>
                  </div>
                  {nodes.map((b) => {
                    const I = icons[b.kind] || Layers
                    const label = b.name || canonical[b.id] || sections[b.kind as keyof typeof sections]
                    const fixed = !!canonical[b.id]
                    if (!fixed && inactiveBlock(b.kind))
                      return (
                        <div className="rail-row dim" key={b.id}>
                          <button
                            className="rail-main"
                            title={label + ' · Réinstaller l’instrument'}
                            onClick={() => setModal('library')}
                          >
                            <EyeOff />
                            <span>{label}</span>
                          </button>
                          <button
                            className="icon mini"
                            aria-label={'Réinstaller : ' + label}
                            onClick={() => setModal('library')}
                          >
                            <Plus />
                          </button>
                        </div>
                      )
                    const short = String(label)
                      .replace('Aperçu programmation', 'Programmation')
                      .replace('Moteur de découverte', 'Découverte')
                      .replace('Recherche par intention', 'Recherche')
                      .replace('Cadran des 4 saisons', 'Cadran des saisons')
                    return (
                      <div
                        key={b.id}
                        className={
                          'rail-row ' +
                          (selected === b.id ? 'chosen ' : '') +
                          (!b.visible ? 'dim ' : '') +
                          (drag === b.id ? 'dragged' : '')
                        }
                        draggable={!fixed}
                        onDragStart={() => setDrag(b.id)}
                        onDragOver={(e) => {
                          if (!fixed) e.preventDefault()
                        }}
                        onDragEnd={() => setDrag('')}
                        onDrop={(e) => {
                          e.preventDefault()
                          if (!fixed) reorder(drag, b.id)
                          setDrag('')
                        }}
                      >
                        <button
                          className="rail-main"
                          title={label}
                          aria-pressed={b.id === selected}
                          onClick={() => select(b.id)}
                        >
                          <I />
                          <span>{short}</span>
                        </button>
                        {(b.id !== 'page' || page.id !== 'accueil') && (
                          <button
                            className="icon mini visibility"
                            aria-label={(b.visible ? 'Masquer ' : 'Afficher ') + label}
                            title={b.visible ? 'Masquer' : 'Afficher'}
                            onClick={() => toggle(b)}
                          >
                            {b.visible ? <Eye /> : <EyeOff />}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
              {!trying && (
                <div className="rail-foot">
                  <Line
                    selected={identity}
                    icon={Settings}
                    label="Réglages du site"
                    onClick={() => {
                      setIdentity(true)
                      studio.getState().setInspector(true)
                      if (narrow) setSidePanel('right')
                    }}
                  />
                  <Line
                    selected={adminIds.includes(ctx.panel)}
                    icon={Activity}
                    label="System Health"
                    end={<ChevronRight size={14} />}
                    onClick={() => ctx.setPanel('health')}
                  />
                  <div className="foot-divider" />
                  <button className="receipt" onClick={() => ctx.setPanel('docs')}>
                    <span>
                      <FlaskConical size={15} />
                      AIME ONE · Démo
                    </span>
                    <CircleHelp size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
        <section
          id="pane-stage"
          aria-label="+ — Simulation et composition"
          className="stage"
          inert={narrow && !!panel}
        >
          {!narrow && !expanded && aiOpen && divider('left')}
          {!narrow && !expanded && meOpen && divider('right')}
          {sim.active ? (
            <PlaylistStage sim={sim} expanded={expanded} expand={() => setExpanded((v) => !v)} />
          ) : (
            <>
              <div className="canvas-tools">
                <h2 className="zone-title">
                  <b>+</b>
                  <span>—</span> Simulation et composition
                </h2>
                <div className="devices" role="group" aria-label="Format d’affichage">
                  <button
                    className="icon"
                    title="Ordinateur"
                    aria-label="Ordinateur"
                    aria-pressed={device === 'desktop'}
                    onClick={() => studio.getState().setBreakpoint('desktop')}
                  >
                    <Monitor />
                  </button>
                  <button
                    className="icon"
                    title="Tablette"
                    aria-label="Tablette"
                    aria-pressed={device === 'tablet'}
                    onClick={() => studio.getState().setBreakpoint('tablet')}
                  >
                    <Tablet />
                  </button>
                  <button
                    className="icon"
                    title="Mobile"
                    aria-label="Mobile"
                    aria-pressed={device === 'mobile'}
                    onClick={() => studio.getState().setBreakpoint('mobile')}
                  >
                    <Smartphone />
                  </button>
                </div>
                <div className="canvas-end">
                  <label className="page-switch" title={text(page.name, ctx.lang)}>
                    <Home size={15} />
                    <span className="truncate">{text(page.name, ctx.lang)}</span>
                    <ChevronDown size={13} />
                    <select
                      aria-label="Page affichée"
                      value={page.id}
                      onChange={(e) => changePage(e.target.value)}
                    >
                      {ctx.site.pages.map((p: Item) => (
                        <option key={p.id} value={p.id}>
                          {text(p.name, ctx.lang)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="zoom">
                    {Math.round(zoom * 100)} % <ChevronDown size={12} />
                    <select aria-label="Zoom" value={zoom} onChange={(e) => setZoom(+e.target.value)}>
                      {[0.5, 0.75, 0.9, 1, 1.1, 1.25, 1.5].map((z) => (
                        <option key={z} value={z}>
                          {Math.round(z * 100)} %
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="icon expand"
                    title={expanded ? 'Rétablir les panneaux' : 'Agrandir le canevas'}
                    aria-label={expanded ? 'Rétablir les panneaux' : 'Agrandir le canevas'}
                    onClick={() => setExpanded((v) => !v)}
                  >
                    {expanded ? <Minimize /> : <Maximize />}
                  </button>
                </div>
              </div>
              <div className="canvas-wrap">
                {trying?.comparing ? (
                  <Comparison ctx={ctx} site={site} device={device} zoom={zoom} />
                ) : (
                  <>
                    <div ref={ref} className={'frame ' + device}>
                      <div style={{ zoom }} className="paper-fit">
                        {trying && <TrialPreview key={'preview-' + trialKey} ctx={ctx} site={site} />}
                        {site.pages.some((p: Item) => p.id === page.id) ? (
                          <Visitor
                            key={trying ? trialKey : 'editor'}
                            site={site}
                            lang={ctx.lang}
                            setLang={ctx.setLang}
                            page={page.id}
                            setPage={changePage}
                            onSelect={(id) => {
                              studio.getState().selectSection(id)
                              showContext(false)
                              setIdentity(false)
                            }}
                          />
                        ) : (
                          <div className="empty-stage">
                            <EyeOff />
                            <h3>{inactivePage ? 'Instrument désinstallé' : 'Page masquée'}</h3>
                            <button
                              className="secondary"
                              onClick={() => (inactivePage ? setModal('library') : toggle({ id: 'page' }))}
                            >
                              {inactivePage ? 'Gérer les instruments' : 'Rendre visible'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              {trying ? (
                <TrialFoot ctx={ctx} open={setModal} />
              ) : (
                <div className="stage-foot">
                  <span>
                    <Layers size={13} />
                    {text(page.name, ctx.lang)}
                    <ChevronRight size={12} />
                    {nodes.find((n) => n.id === selected)?.name || canonical[selected] || 'Section'}
                  </span>
                  <button
                    onClick={() =>
                      void ctx
                        .flush()
                        .then(() => ctx.notify('Brouillon à jour'))
                        .catch(() => {})
                    }
                    title="Enregistrer le brouillon"
                  >
                    <Cloud size={15} />
                    {ctx.saving
                      ? 'Enregistrement…'
                      : ctx.dirty
                        ? 'Enregistrer'
                        : ctx.current.model
                          ? 'Modèle · Recette'
                          : autonomous
                            ? 'Enregistré localement'
                            : 'Enregistré en recette'}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
        <aside
          id="pane-right"
          aria-label="ME — UNION"
          inert={narrow && panel !== 'right'}
          className={
            'right-pane pane ' + (panel === 'right' ? 'shown ' : '') + (!meOpen && !narrow ? 'folded' : '')
          }
        >
          {paneHeading('right', meOpen)}
          {sim.active ? (
            <PlaylistME sim={sim} showCenter={() => setSidePanel('')} />
          ) : (
            <>
              <div className={trying ? 'tabs trial-tabs' : 'tabs'}>
                {trying && (
                  <button
                    aria-pressed={contextTab}
                    className={contextTab ? 'active' : ''}
                    onClick={() => showContext(true)}
                  >
                    Contexte
                  </button>
                )}
                <button
                  aria-pressed={!contextTab && !identity}
                  className={!contextTab && !identity ? 'active' : ''}
                  onClick={() => {
                    showContext(false)
                    setIdentity(false)
                  }}
                >
                  Contenu
                </button>
                <button
                  aria-pressed={!contextTab && identity}
                  className={!contextTab && identity ? 'active' : ''}
                  onClick={() => {
                    showContext(false)
                    setIdentity(true)
                  }}
                >
                  Identité
                </button>
                {narrow && !trying && <small className="muted">Projet local</small>}
                <button
                  className="icon mini"
                  aria-label="Ouvrir les collections du projet"
                  title="Collections du projet"
                  onClick={() => ctx.setPanel('collections')}
                >
                  <Database />
                </button>
              </div>
              {trying && contextTab ? (
                <TrialContext key={resource?.id} ctx={ctx} open={setModal} />
              ) : (
                <>
                  <div className="prop-head">
                    {contextTitle(identity ? 'site' : selected)}
                    <LangSwitch lang={ctx.lang} onChange={ctx.setLang} />
                  </div>
                  <div key={identity ? 'site' : selected} className="prop-scroll nice-scroll">
                    <Inspector
                      ctx={ctx}
                      selected={identity ? 'site' : selected}
                      page={page}
                      blocks={blocks}
                      styleTab={false}
                      reorder={reorder}
                      changePage={changePage}
                    />
                  </div>
                </>
              )}
            </>
          )}
        </aside>
      </main>
      {sim.active &&
        sim.dialog &&
        (sim.dialog.kind === 'demo' ? (
          <ResourceDemo ctx={ctx} r={sim.dialog.resource} back={() => sim.open({ kind: 'instruments' })} />
        ) : (
          <PlaylistModal key={sim.dialog.kind + sim.dialog.track?.id} sim={sim} />
        ))}
      {modal === 'page' && (
        <Modal title="Ajouter une page" close={() => setModal('')}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              addPage()
            }}
          >
            <Field label="Nom de la page" value={newName} max={80} set={setNewName} />
            <button className="primary" disabled={!newName.trim()}>
              Ajouter
            </button>
          </form>
        </Modal>
      )}
      {trying && ['library', 'discard', 'reference', 'context', 'review'].includes(modal) && (
        <TrialModal
          key={modal}
          ctx={ctx}
          which={modal}
          close={() => setModal('')}
          focus={() => {
            showTools(true)
            showContext(true)
            setSidePanel('')
          }}
        />
      )}
      {!trying && modal === 'library' && <ProjectInstruments ctx={ctx} close={() => setModal('')} />}
      {modal === 'block' && (
        <Modal title="Ajouter une section" kicker={text(page.name)} close={() => setModal('')}>
          <div className="add-grid">
            {Object.entries(sections).map(([k, v]) => {
              const I = icons[k]
              return (
                <button key={k} onClick={() => (inactiveBlock(k) ? setModal('library') : addBlock(k))}>
                  <I size={18} />
                  {v}
                  {inactiveBlock(k) ? ' · Réinstaller' : ''}
                </button>
              )
            })}
          </div>
        </Modal>
      )}
    </>
  )
}
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="prop-group" open>
      <summary>
        {title}
        <ChevronDown size={15} />
      </summary>
      <div className="group-inner">{children}</div>
    </details>
  )
}
type InspectorProps = {
  ctx: StudioContext
  selected: string
  page: Item
  blocks: Item[]
  styleTab: boolean
  reorder: (id: string, t: string) => void
  changePage: (id: string) => void
}
function Appearance({
  ctx,
  selected,
  blocks,
  reorder,
}: Pick<InspectorProps, 'ctx' | 'selected' | 'blocks' | 'reorder'>) {
  const { site: s, edit } = ctx
  const block = blocks.find((b) => b.id === selected),
    index = blocks.findIndex((b) => b.id === selected)
  const blockOf = (a: Site) => a.sections.find((b: Item) => b.id === selected)
  if (selected === 'hero')
    return (
      <>
        <Group title="Disposition">
          <div className="field">
            <span>Alignement du texte</span>
            <div className="switch" role="group" aria-label="Alignement du texte">
              <button aria-pressed={!s.style.center} onClick={() => edit((a) => (a.style.center = false))}>
                Gauche
              </button>
              <button aria-pressed={s.style.center} onClick={() => edit((a) => (a.style.center = true))}>
                Centré
              </button>
            </div>
          </div>
          <Range
            label="Hauteur du hero"
            min={52}
            max={95}
            value={s.style.height}
            onChange={(v) => edit((a) => (a.style.height = v))}
          />
          <Range
            label="Taille du titre"
            min={70}
            max={135}
            value={s.style.scale}
            onChange={(v) => edit((a) => (a.style.scale = v))}
          />
        </Group>
        <Group title="Arrière-plan">
          <Range
            label="Voile de contraste"
            min={0}
            max={80}
            value={s.style.shade}
            onChange={(v) => edit((a) => (a.style.shade = v))}
          />
          <Range
            label="Point focal horizontal"
            min={0}
            max={100}
            value={s.style.position}
            onChange={(v) => edit((a) => (a.style.position = v))}
          />
          <CheckField
            label="Défilement automatique"
            checked={s.style.autoplay}
            set={(v) => edit((a) => (a.style.autoplay = v))}
          />
        </Group>
      </>
    )
  return (
    <>
      {block && (
        <Group title="Mise en page">
          <Field
            label="Nom dans la structure"
            value={block.name}
            max={150}
            set={(v) => edit((a) => (blockOf(a).name = v))}
          />
          <CheckField
            label="Visible"
            checked={block.visible}
            set={(v) => edit((a) => (blockOf(a).visible = v))}
          />
          <CheckField
            label="Espacement compact"
            checked={!!block.compact}
            set={(v) => edit((a) => (blockOf(a).compact = v))}
          />
          {['gallery', 'territory-grid', 'programme-preview', 'places-list'].includes(block.kind) && (
            <Range
              label="Nombre de fiches"
              value={block.limit}
              min={1}
              max={20}
              suffix=""
              onChange={(v) => edit((a) => (blockOf(a).limit = v))}
            />
          )}
        </Group>
      )}
      {block && (
        <Group title="Position">
          <div className="order-actions">
            <button
              disabled={index === 0}
              className="secondary"
              onClick={() => reorder(selected, blocks[index - 1].id)}
            >
              <ArrowUp size={15} />
              Monter
            </button>
            <button
              disabled={index === blocks.length - 1}
              className="secondary"
              onClick={() => reorder(selected, blocks[index + 1].id)}
            >
              <ArrowDown size={15} />
              Descendre
            </button>
          </div>
          <button
            className="danger"
            onClick={() => {
              edit((a) => (a.sections = a.sections.filter((x: Item) => x.id !== selected)))
              ctx.store.getState().selectSection('header')
            }}
          >
            <Trash2 size={15} />
            Retirer la section
          </button>
        </Group>
      )}
      <Group title="Design System">
        <p className="muted">Police Outfit, palette et grille héritées du système AIME.</p>
        {!ctx.trial && (
          <button className="secondary" onClick={() => ctx.setPanel('system')}>
            <Palette size={16} />
            Voir les variables
          </button>
        )}
        <button className="secondary" onClick={() => ctx.setStudioLight((v) => !v)}>
          {ctx.studioLight ? <Moon size={16} /> : <Sun size={16} />}Éditeur{' '}
          {ctx.studioLight ? 'sombre' : 'clair'}
        </button>
      </Group>
    </>
  )
}
export function Inspector({ ctx, selected, page, blocks, styleTab, reorder, changePage }: InspectorProps) {
  const { site: s, lang, edit } = ctx
  const canDemoClip =
    ctx.catalog.models.some((m) => m.id === ctx.current.origin && m.clip === 'motion') &&
    s.hero.frames.some(
      (f: Item) =>
        f.id === ctx.catalog.models.find((x) => x.id === ctx.current.origin)?.site.hero.frames[0]?.id,
    )
  const [picker, setPicker] = useState<number | null>(null)
  const [link, setLink] = useState('')
  const [warn, setWarn] = useState('')
  const block = blocks.find((b) => b.id === selected)
  const h = s.hero,
    c = s.content
  const editItem = (getter: (a: Site) => Item, key: string, value: string) =>
    edit((a) => {
      const x = getter(a)
      x[key] = local(x[key], lang, value)
    })
  const field = (getter: (a: Site) => Item, key: string, label: string, rows = 0, placeholder = '') => (
    <Field
      label={label}
      rows={rows}
      value={text(getter(s)[key], lang)}
      set={(v) => editItem(getter, key, v)}
      placeholder={placeholder}
    />
  )
  const home = (a: Site) => a.hero
  const pageOf = (a: Site) => a.pages.find((p: Item) => p.id === page.id)
  const blockOf = (a: Site) => a.sections.find((b: Item) => b.id === selected)
  const replace = (id: string) => {
    if (picker === null) return
    edit((a) => {
      const arr = a.hero.frames
      arr[picker] = { ...arr[picker], id, caption: id === arr[picker]?.id ? arr[picker]?.caption : '' }
    })
    setPicker(null)
  }
  if (styleTab) return <Appearance ctx={ctx} selected={selected} blocks={blocks} reorder={reorder} />
  if (selected === 'hero')
    return (
      <>
        <Group title="Média de fond">
          <div className="switch media-switch">
            <button
              aria-pressed={h.mode === 'photo'}
              onClick={() => {
                if (h.mode !== 'photo') edit((a) => (a.hero.mode = 'photo'))
              }}
            >
              <Image size={15} />
              Photo
            </button>
            <button
              aria-pressed={h.mode === 'video'}
              onClick={() => {
                if (!h.videoUrl && !canDemoClip) {
                  setLink('')
                  setWarn('')
                  setPicker(-1)
                  return
                }
                if (h.mode !== 'video')
                  edit((a) => {
                    a.hero.mode = 'video'
                    a.hero.videoUrl ||= 'motion'
                  })
              }}
            >
              <Film size={15} />
              Vidéo
            </button>
          </div>
          {h.mode === 'photo' ? (
            <div className="thumbs">
              {h.frames.map((f: Item, i: number) => (
                <button
                  key={i}
                  className="thumb"
                  title={'Modifier l’image ' + (i + 1)}
                  onClick={() => {
                    setPicker(i)
                    setLink('')
                    setWarn('')
                  }}
                  aria-label={'Image ' + (i + 1) + ' : ' + f.caption}
                >
                  <img src={mediaUrl(f.id)} alt="" />
                </button>
              ))}
              {h.frames.length < 12 && (
                <button
                  aria-label="Ajouter une image"
                  className="thumb-add"
                  onClick={() => {
                    setPicker(h.frames.length)
                    setLink('')
                    setWarn('')
                  }}
                >
                  <Plus size={17} />
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="video-line">
                <Film size={17} />
                <span>{h.videoUrl === 'motion' ? 'Mouvement · Démo paysage' : 'Vidéo du projet'}</span>
                <button
                  className="icon mini"
                  aria-label="Modifier la vidéo"
                  onClick={() => {
                    setLink(h.videoUrl === 'motion' ? '' : h.videoUrl)
                    setPicker(-1)
                  }}
                >
                  <MoreHorizontal />
                </button>
              </div>
              <button
                className="secondary"
                onClick={() => {
                  setLink(h.videoUrl === 'motion' ? '' : h.videoUrl)
                  setPicker(-1)
                }}
              >
                Choisir une vidéo
              </button>
            </>
          )}
        </Group>
        <Group title="Textes">
          <Field
            label="Surtitre"
            value={[text(h.kickerA, lang), text(h.kickerB, lang)].filter(Boolean).join(' · ')}
            set={(v) =>
              edit((a) => {
                a.hero.kickerA = Object.fromEntries(
                  langues.map((l) => [
                    l,
                    l === lang ? v : [text(h.kickerA, l), text(h.kickerB, l)].filter(Boolean).join(' · '),
                  ]),
                )
                a.hero.kickerB = ''
              })
            }
          />
          {field(home, 'titleLines', 'Titre', 3)}
          {field((a) => a.content, 'description', 'Sous-titre', 2)}
        </Group>
        <Group title="Boutons">
          {field(home, 'ctaPrimary', 'Bouton principal')}
          {field(home, 'ctaSecondary', 'Bouton secondaire')}
          {['primary', 'secondary'].map((key, i) => (
            <label className="field" key={key}>
              <span>Destination {i + 1}</span>
              <select value={h[key] || ''} onChange={(e) => edit((a) => (a.hero[key] = e.target.value))}>
                <option value="">Automatique</option>
                {s.pages
                  .filter((p: Item) => p.visible)
                  .map((p: Item) => (
                    <option key={p.id} value={p.id}>
                      {text(p.name, lang)}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </Group>
        {picker !== null && (
          <Modal
            title={picker < 0 ? 'Vidéo de fond' : 'Médiathèque'}
            close={() => setPicker(null)}
            kicker="Hero"
          >
            <p className="muted">
              {picker < 0
                ? 'Vidéo MP4 ou WebM. La première image reste l’affiche de repli.'
                : 'Choisissez une image du projet ou saisissez une adresse directe.'}
            </p>
            {picker >= 0 && (
              <div className="media-list">
                {[
                  ...new Set(
                    [
                      ...h.frames.map((f: Item) => f.id),
                      ...entries(s)
                        .filter(({ item }) => !item.archived && !item._private)
                        .map(({ item }) => item.img),
                    ].filter(Boolean),
                  ),
                ].map((id) => (
                  <button key={id} onClick={() => replace(id)}>
                    <img
                      alt={title(entries(s).find((e) => e.item.img === id)?.item) || 'Image du projet'}
                      src={mediaUrl(id)}
                    />
                  </button>
                ))}
              </div>
            )}
            <Field label="URL HTTPS" value={link} set={setLink} placeholder="https://…" />
            {warn && (
              <p role="alert" className="danger-text">
                {warn}
              </p>
            )}
            {picker >= 0 && picker < h.frames.length && (
              <>
                <Field
                  label="Description de l’image"
                  value={h.frames[picker].caption}
                  set={(v) => edit((a) => (a.hero.frames[picker].caption = v))}
                  max={400}
                />
                <div className="flex gap-2 flex-wrap">
                  <button
                    className="secondary"
                    onClick={() => {
                      edit((a) => {
                        const f = a.hero.frames
                        f.unshift(f.splice(picker, 1)[0])
                      })
                      setPicker(null)
                    }}
                  >
                    Mettre en premier
                  </button>
                  <button
                    className="danger"
                    onClick={() => {
                      edit((a) => a.hero.frames.splice(picker, 1))
                      setPicker(null)
                    }}
                  >
                    Retirer
                  </button>
                </div>
              </>
            )}
            {picker < 0 && canDemoClip && (
              <button
                className="secondary"
                onClick={() => {
                  edit((a) => {
                    a.hero.videoUrl = 'motion'
                    a.hero.mode = 'video'
                  })
                  setPicker(null)
                }}
              >
                Utiliser la démo animée
              </button>
            )}
            <button
              className="primary"
              onClick={() => {
                if (!link.trim() && picker >= 0 && picker < h.frames.length) {
                  setPicker(null)
                  return
                }
                try {
                  const u = new URL(link)
                  if (u.protocol !== 'https:' || u.username || u.password || u.href.length > 1800) throw Error()
                  if (picker < 0) {
                    edit((a) => {
                      a.hero.videoUrl = u.href
                      a.hero.mode = 'video'
                    })
                    setPicker(null)
                  } else replace(u.href)
                } catch {
                  setWarn('Entrez une adresse HTTPS valide.')
                }
              }}
            >
              {link ? 'Utiliser cette URL' : 'Valider'}
            </button>
          </Modal>
        )}
      </>
    )
  if (selected === 'site' || selected === 'header' || selected === 'footer')
    return (
      <>
        <Group title="Identité">
          <Field label="Nom du site" max={140} value={c.name} set={(v) => edit((a) => (a.content.name = v))} />
          <Field
            label="Signature"
            value={c.signature}
            max={80}
            set={(v) => edit((a) => (a.content.signature = v))}
          />
          {field((a) => a.content, 'description', 'Présentation', 3)}
          <label className="field">
            <span>Emblème</span>
            <select value={c.logo} onChange={(e) => edit((a) => (a.content.logo = e.target.value))}>
              <option value="landscape">Montagne</option>
              <option value="culture">Culture</option>
              <option value="association">Association</option>
              <option value="pro">Atelier</option>
              <option value="minimal">Minimal</option>
            </select>
          </label>
        </Group>
        {selected === 'header' ? (
          <Group title="Navigation">
            {s.pages.map((p: Item) => (
              <div key={p.id}>
                {field((x) => x.pages.find((v: Item) => v.id === p.id), 'name', text(p.name))}
              </div>
            ))}
          </Group>
        ) : (
          <>
            <Group title="Référencement">
              <Field
                label="Titre SEO"
                value={c.seo.title}
                max={280}
                set={(v) => edit((a) => (a.content.seo.title = v))}
              />
              <Field
                label="Description SEO"
                value={c.seo.description}
                rows={3}
                max={500}
                set={(v) => edit((a) => (a.content.seo.description = v))}
              />
            </Group>
            <Group title="Confidentialité">
              <Field
                label="Notes privées · jamais exportées"
                value={s.privateNotes || ''}
                max={4600}
                rows={4}
                set={(v) => edit((a) => (a.privateNotes = v))}
              />
            </Group>
          </>
        )}
        {!ctx.trial && (
          <Group title="Espace">
            <button className="secondary" onClick={() => ctx.setPanel('projects')}>
              <FolderOpen size={16} />
              Gérer les projets
            </button>
            <button className="secondary" onClick={() => ctx.setPanel('health')}>
              <Activity size={16} />
              AIME Admin
            </button>
          </Group>
        )}
      </>
    )
  if (block)
    return (
      <>
        <Group title="Section">
          {field(blockOf, 'heading', 'Titre affiché', 0, 'Titre automatique')}
          {field(blockOf, 'body', 'Texte', 4)}
          <button className="secondary" onClick={() => ctx.setPanel('collections')}>
            <Database size={15} />
            Ouvrir les collections
          </button>
        </Group>
      </>
    )
  return (
    <Group title="Page">
      {field(pageOf, 'name', 'Titre dans le menu')}
      {field(pageOf, 'body', 'Texte de présentation', 5)}
      {page.id !== 'accueil' && (
        <CheckField
          label="Page visible"
          checked={page.visible}
          set={(v) => edit((a) => (pageOf(a).visible = v))}
        />
      )}
      <button className="secondary" onClick={() => ctx.setPanel('collections')}>
        <Database size={16} />
        Modifier les fiches
      </button>
      {!icons[page.id] && !page.id.startsWith('collection:') && (
        <button
          className="danger"
          onClick={() => {
            edit((a) => {
              a.pages = a.pages.filter((x: Item) => x.id !== page.id)
              a.sections = a.sections.filter((x: Item) => x.page !== page.id)
            })
            changePage('accueil')
          }}
        >
          Supprimer la page
        </button>
      )}
    </Group>
  )
}
