// Points de montage des surfaces. Le shell de recette est seul responsable d'initialiser
// un store. L'hôte peut fournir ses actions et monter les surfaces sans charger App.tsx.
import type { Site, StudioContext } from './studio'
import { Collections } from './components/Collections'
import { Projects } from './components/Projects'
import { Admin } from './components/Admin'
import { Versions } from './components/Versions'
import { Communication, Economy, Exports } from './components/Instruments'

export { Inspector } from './components/Editor'
export { SystemHealth } from './components/Admin'
export { Visitor, Block } from './viewer/Visitor'
export { ProgramView, SearchBox, Dial, Discovery, Mosaic, Simulator } from './viewer/Features'
export { Geo } from './viewer/Geo'
export type { StudioContext } from './studio'

export function StudioPanels({ ctx, site, release }: { ctx: StudioContext; site: Site; release: Site | null }) {
  // site = projection du brouillon ; release = dernière publication autorisée, jamais le brouillon.
  const panel = ctx.panel
  return (
    <>
      {panel === 'collections' && <Collections ctx={ctx} />}
      {(panel === 'projects' || ctx.dialog) && <Projects ctx={ctx} />}
      {['health', 'registry', 'lab', 'system', 'docs'].includes(panel) && <Admin ctx={ctx} />}
      {panel === 'communications' && <Communication ctx={ctx} site={site} />}
      {panel === 'economy' && <Economy ctx={ctx} />}
      {panel === 'exports' && <Exports ctx={ctx} release={release} />}
      {panel === 'versions' && <Versions ctx={ctx} />}
    </>
  )
}
