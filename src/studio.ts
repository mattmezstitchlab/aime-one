import { official } from './design'
export { official, tokens } from './design'
import type { Dispatch, SetStateAction } from 'react'
import type { TrialState } from './components/Trial'
export type Lang = 'fr' | 'en' | 'nl'
export type Site = Record<string, any>
export type Item = Record<string, any>
export type Schema = { label: string[]; fields: string[]; titleKey: string; icon: string }
export type Model = Item & { id: string; name: string; offer: string; subtitle: string; site: Site }
export type Scenario = { id: string; label: string }
export type Catalog = {
  playlist: Item
  models: Model[]
  examples: Model[]
  universes: Item[]
  instruments: Item[]
  designs: Item[]
  plans: Item[]
  future: Item[]
  version: string
  schemas: Record<string, Schema>
  scenarios: Scenario[]
  sourceHash: string
}
export type ProjectRow = {
  id: string
  name: string
  revision: number
  origin: string
  updated_at: string
  archived: boolean
  edition: number
  publication?: string
  cover?: string
  universeName?: string
  library?: Item
}
export type Project = {
  id: string
  model?: boolean
  origin: string
  draft: Site
  published: Site | null
  revision: number
  edition: number
  archived: boolean
  versions?: { id: string; name: string; at: string }[]
  inviteUntil?: number
}
export type Panel =
  | 'simulation'
  | 'home'
  | 'my-projects'
  | 'universes'
  | 'templates'
  | 'instruments'
  | 'market'
  | 'settings'
  | 'versions'
  | 'editor'
  | 'collections'
  | 'projects'
  | 'health'
  | 'registry'
  | 'lab'
  | 'system'
  | 'docs'
  | 'communications'
  | 'economy'
  | 'exports'
type Dialog = 'import' | 'create' | 'clone' | 'blank' | null
type Setter<T> = Dispatch<SetStateAction<T>>
export interface EditorStore {
  <T>(selector: (s: any) => T): T
  getState: () => {
    selectSection: (id: string) => void
    setBreakpoint: (device: string) => void
    setNav: (open: boolean) => void
    setInspector: (open: boolean) => void
  }
}
export type StudioContext = {
  trial?: TrialState
  beginTrial: (resource: Item, id: string) => Promise<void>
  store: EditorStore
  site: Site
  catalog: Catalog
  current: Project
  rows: ProjectRow[]
  lang: Lang
  setLang: Setter<Lang>
  panel: Panel
  setPanel: Setter<Panel>
  simulationProject: string
  simulatePlaylist: (project?: string) => void
  endSimulation: (settings?: Item) => void
  dialog: Dialog
  setDialog: Setter<Dialog>
  manager: Item
  manage: (action: string, details: Item) => Promise<void>
  command: (payload: Item, target?: string) => Promise<Item>
  selectedModel: string
  pickModel: (id: string) => void
  switchProject: (id: string, destination?: Panel) => Promise<void>
  install: (p: Project) => void
  refresh: () => Promise<ProjectRow[]>
  edit: (mutate: (s: Site) => void) => void
  flush: () => Promise<void>
  notify: (message: string) => void
  page: string
  setPage: Setter<string>
  saving: boolean
  dirty: boolean
  pending: boolean
  history: (redo: boolean) => void
  setPreview: () => void
  showPublish: () => void
  publish: (remove?: boolean) => void
  create: (body: Item) => Promise<void>
  studioLight: boolean
  setStudioLight: Setter<boolean>
}
export const origin = 'https://leaf-charm-drum-oasis.grok.me'
export function modelProject(m: Model): Project {
  return {
    id: m.id,
    model: true,
    origin: m.origin || m.id,
    draft: structuredClone(m.site),
    published: m.id === 'starter' ? null : m.site,
    archived: false,
    revision: 0,
    edition: 0,
  }
}
export function bindProject(store: any, p: Project) {
  store.setState({
    projects: [],
    trail: [],
    futureTrail: [],
    sitePast: [],
    siteFuture: [],
    selectedIds: [],
    selectedSectionId: 'hero',
    previewing: false,
  })
  store.getState().adopt({
    id: p.id,
    name: p.draft.content.name,
    systemId: 'aime-system',
    systemLink: 'linked',
    snapshot: official,
    versions: [],
    site: structuredClone(p.draft),
    format: 'site',
    status: 'draft',
  })
}
export function notifyError(e: unknown) {
  return e instanceof Error ? e.message : 'Une erreur est survenue. Réessayez.'
}
export let autonomous = new URLSearchParams(location.search).get('autonome') === '1'
export function useAutonomous() {
  autonomous = true
}
export function linkTo(query: string) {
  return '/' + query + (autonomous ? (query ? '&' : '?') + 'autonome=1' : '')
}
export async function api(path: string, method = 'GET', data?: any) {
  if (autonomous) {
    const file = '/runtime/demo.js'
    const { call } = await import(/* @vite-ignore */ file)
    return call(path, method, data)
  }
  let r
  try {
    r = await fetch(path, {
      method,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
    })
  } catch {
    throw new Error('Connexion au serveur de recette interrompue.')
  }
  const value = await r.json().catch(() => null)
  if (path === '/api/catalogue' && r.headers.get('X-AIME-Mode') === 'autonome') useAutonomous()
  if (!r.ok || !value) throw new Error(value?.error || `Service indisponible (${r.status}).`)
  return value
}
export const uid = () => crypto.randomUUID()
export const fmt = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
export function download(name: string, body: Blob | string, mime = 'application/json;charset=utf-8') {
  const url = URL.createObjectURL(body instanceof Blob ? body : new Blob([body], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}
