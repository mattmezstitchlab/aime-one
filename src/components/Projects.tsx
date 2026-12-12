import { useState } from 'react'
import {
  ArrowUpRight,
  Archive,
  Copy,
  File,
  Plus,
  Trash2,
  Upload,
  RotateCcw,
  ExternalLink,
  ArrowRight,
  Pencil,
} from 'lucide-react'
import {
  api,
  fmt,
  modelProject,
  notifyError,
  origin,
  linkTo,
  type Item,
  type ProjectRow,
  type StudioContext,
} from '../studio'
import { cleanSite, fromBundle, mediaUrl, structure } from '../../lib/model.js'
import { compose, creativeLevel } from '../../lib/native.js'
import { Field, Modal, CheckField, Range, Tool } from './Common'

function CreateDialog({ ctx }: { ctx: StudioContext }) {
  const [name, setName] = useState('')
  const [model, setModel] = useState(ctx.selectedModel)
  const [structureOnly, setStructure] = useState(
    ctx.dialog === 'clone' && (!ctx.current.published || (!!ctx.current.model && ctx.dirty)),
  )
  const [brief, setBrief] = useState('')
  const [freedom, setFreedom] = useState(50)
  const [mode, setMode] = useState('model')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [value, setValue] = useState<any>(null)
  const blank = ctx.dialog === 'blank'
  const isImport = ctx.dialog === 'import',
    isClone = ctx.dialog === 'clone'
  const close = () => ctx.setDialog(null)
  const computed = mode === 'compose' && brief.trim() ? compose({ text: brief, freedom, images: [] }) : null
  const level = creativeLevel(freedom)
  async function readFile(file?: File) {
    setValue(null)
    setError('')
    try {
      if (!file) return
      if (file.size > 1024000) throw Error('Le fichier doit peser moins de 1 Mo.')
      const obj = JSON.parse(await file.text())
      fromBundle(obj, ctx.catalog.schemas)
      setValue(obj)
    } catch (e) {
      setError(e instanceof SyntaxError ? 'Fichier JSON incorrect.' : notifyError(e))
    }
  }
  async function submit() {
    setError('')
    setPending(true)
    try {
      if (isImport) {
        if (!value) throw Error('Sélectionnez un fichier JSON de configuration ou un bundle Studio.')
        await ctx.create({ action: 'import', bundle: value })
        return
      }
      if (!name.trim()) throw Error('Saisissez le nom du projet.')
      if (blank && mode === 'model') {
        await ctx.create({ action: 'blank', name: name.trim() })
        return
      }
      if (isClone) {
        await ctx.flush()
        if (ctx.current.model && !structureOnly) {
          const site = structuredClone(ctx.current.draft)
          site.content.name = name.trim()
          await ctx.create({ action: 'fork', origin: ctx.current.origin, site })
          return
        }
        await ctx.create({
          action: 'clone',
          origin: ctx.current.origin,
          id: ctx.current.model ? undefined : ctx.current.id,
          name,
          structure: structureOnly,
        })
        return
      }
      const starter = ctx.catalog.models.find((m) => m.id === 'starter')!.site
      if (mode === 'compose') {
        if (!computed) throw Error('Décrivez votre projet.')
        const site = structure(starter, starter, name, ctx.catalog.schemas)
        site.content.description = brief.trim()
        site.hero.titleLines = name.trim()
        site.pages = computed.site.pages.map((p: Item, i: number) => ({
          id: i === 0 ? 'accueil' : p.slug === 'agenda' ? 'programmation' : p.id,
          slug: p.slug,
          name: p.name,
          children: [],
          visible: true,
          body: '',
        }))
        site.sections = []
        computed.site.pages.forEach((p: Item, i: number) =>
          p.sectionIds.forEach((sid: string) => {
            const sec = computed.site.sections.find((s: Item) => s.id === sid)
            if (!sec || ['hero', 'header', 'footer'].includes(sec.kind)) return
            const kind =
              sec.kind === 'events' ? 'programme-preview' : sec.kind === 'gallery' ? 'gallery' : 'text'
            site.sections.push({
              id: sid,
              page: site.pages[i].id,
              kind,
              name: sec.name,
              heading: sec.name,
              body: '',
              visible: true,
            })
          }),
        )
        if (computed.site.content.services)
          site.content.services = computed.site.content.services.map((s: Item) => ({
            id: crypto.randomUUID(),
            name: s.name,
          }))
        await ctx.create({ action: 'fork', origin: 'starter', site: cleanSite(site, ctx.catalog.schemas) })
      } else {
        const original = ctx.catalog.models.find((m) => m.id === model)!.site
        const site = structureOnly
          ? structure(original, starter, name, ctx.catalog.schemas)
          : structuredClone(original)
        site.content.name = name.trim()
        if (model === 'starter') site.hero.titleLines = name.trim()
        await ctx.create({ action: 'fork', origin: model, site })
      }
    } catch (e) {
      setError(notifyError(e))
    } finally {
      setPending(false)
    }
  }
  return (
    <Modal
      title={
        isImport
          ? 'Importer un projet'
          : isClone
            ? 'Dupliquer le projet'
            : blank
              ? 'Créer un projet vide'
              : 'Nouveau projet'
      }
      kicker="AIME ONE"
      close={close}
    >
      {isImport ? (
        <>
          <p>
            Un import validé crée un nouveau brouillon sans écraser de projet. Format de données :
            aime-studio-import/v1.
          </p>
          <label className="field">
            <span>Configuration ou bundle JSON</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void readFile(e.target.files?.[0])}
            />
          </label>
          {value && <p>{value.config.site.name} · Structure validée</p>}
        </>
      ) : (
        <>
          {!isClone && (
            <div className="switch">
              <button aria-pressed={mode === 'model'} onClick={() => setMode('model')}>
                {blank ? 'Projet vide' : 'Modèles'}
              </button>
              <button aria-pressed={mode === 'compose'} onClick={() => setMode('compose')}>
                Composer
              </button>
            </div>
          )}
          <Field label="Nom du projet" max={120} value={name} set={setName} />
          {isClone ? (
            <p>Source : {ctx.site.content.name}. Sans lien de publication ni notes privées.</p>
          ) : mode === 'model' && blank ? (
            <p>
              Une page d’accueil, sans données ni instrument imposé. Vous pourrez ajouter des univers à tout
              moment.
            </p>
          ) : mode === 'model' ? (
            <label className="field">
              <span>Configuration d’origine</span>
              <select value={model} onChange={(e) => setModel(e.target.value)}>
                {ctx.catalog.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <Field label="Décrivez le projet" value={brief} set={setBrief} rows={4} max={2500} />
              <Range label="Liberté créative" min={0} max={100} value={freedom} onChange={setFreedom} />
              <p className="muted">
                {level.label} · {level.line}
              </p>
              {computed && (
                <div className="note">
                  Plan proposé : {computed.plan.pages.join(' · ')}
                  <br />
                  {computed.plan.modules.join(', ')}
                </div>
              )}
              <p className="muted">
                Règles du Composer public, sans IA. Seuls le plan et les textes sont repris.{' '}
                <a href={origin} target="_blank" rel="noreferrer" className="underline">
                  Composer complet ↗
                </a>
              </p>
            </>
          )}
          {!blank && mode === 'model' && (isClone || model !== 'starter') && (
            <>
              <CheckField
                label="Structure seule, collections vides"
                checked={structureOnly}
                set={(v) => {
                  if (isClone && !ctx.current.published && !v)
                    setError('La copie publique exige une version publiée.')
                  else {
                    setError('')
                    setStructure(v)
                  }
                }}
              />
              {!structureOnly && (
                <p className="muted">
                  Les contenus visibles {isClone && !ctx.current.model ? 'de la publication' : 'du modèle'}{' '}
                  seront copiés.
                </p>
              )}
            </>
          )}
        </>
      )}
      <small className="muted">
        Espace de test, sans compte de production. Utilisez des données de démonstration uniquement.
      </small>
      {error && (
        <p role="alert" className="danger-text">
          {error}
        </p>
      )}
      <div className="flex gap-2 justify-end">
        <button className="secondary" onClick={close} disabled={pending}>
          Annuler
        </button>
        <button className="primary" disabled={pending} onClick={() => void submit()}>
          {pending ? 'Création…' : isImport ? 'Importer' : isClone ? 'Dupliquer' : 'Créer le projet'}
          <ArrowRight size={16} />
        </button>
      </div>
    </Modal>
  )
}
export function Projects({ ctx }: { ctx: StudioContext }) {
  const [target, setTarget] = useState<ProjectRow | null>(null)
  const [archive, setArchive] = useState(false)
  const [busy, setBusy] = useState(false)
  async function mutate(row: ProjectRow, action: string) {
    setBusy(true)
    try {
      await ctx.flush()
      const current = await api('/api/projects?id=' + row.id)
      await api('/api/projects', action === 'delete' ? 'DELETE' : 'PUT', {
        action,
        id: row.id,
        revision: current.revision,
      })
      await ctx.refresh()
      if (row.id === ctx.current.id)
        ctx.install(modelProject(ctx.catalog.models.find((m) => m.id === 'starter')!))
      setTarget(null)
      ctx.notify(
        action === 'restore' ? 'Projet restauré' : action === 'archive' ? 'Projet archivé' : 'Projet supprimé',
      )
    } catch (e) {
      ctx.notify(notifyError(e))
    } finally {
      setBusy(false)
    }
  }
  const items = ctx.rows.filter((row) => row.archived === archive)
  return (
    <>
      {ctx.panel === 'projects' && (
        <Tool
          ctx={ctx}
          title="Projets et instances"
          actions={
            <>
              <button
                className="secondary"
                onClick={() => ctx.setDialog('import')}
                aria-label="Importer un projet"
              >
                <Upload size={16} />
                <span className="hide-xs">Importer</span>
              </button>
              <button className="primary" onClick={() => ctx.setDialog('create')} aria-label="Nouveau projet">
                <Plus size={16} />
                <span className="hide-xs">Nouveau projet</span>
              </button>
            </>
          }
        >
          <div className="tool-page">
            <div className="cap">AIME ONE · Modèle maître</div>
            <h2>Configurations</h2>
            <p className="muted">
              Les démonstrateurs sont conservés. La première modification crée une instance indépendante.
            </p>
            <div className="model-grid">
              {ctx.catalog.models.map((m) => (
                <button key={m.id} className="model-card" onClick={() => void ctx.switchProject(m.id)}>
                  {m.site.hero.frames.length ? (
                    <img alt="" src={mediaUrl(m.site.hero.frames[0].id)} />
                  ) : (
                    <div className="empty-photo">
                      <Plus size={26} />
                    </div>
                  )}
                  <div>
                    <b>{m.name}</b>
                    <small>{m.subtitle}</small>
                    <ArrowUpRight size={15} />
                  </div>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 flex-wrap justify-between">
              <h2>Mes instances</h2>
              <div className="switch">
                <button aria-pressed={!archive} onClick={() => setArchive(false)}>
                  Actives
                </button>
                <button aria-pressed={archive} onClick={() => setArchive(true)}>
                  Archives
                </button>
              </div>
            </div>
            <p className="muted">
              Espace serveur de recette, lié au cookie de ce navigateur pendant 30 jours. Aucun compte de
              production. Conservez un export des versions à garder.
            </p>
            {!items.length && (
              <div className="empty">
                {archive ? 'Aucun projet archivé.' : 'Aucune instance pour le moment.'}
              </div>
            )}
            {items.map((r) => (
              <div key={r.id} className="record-row">
                <button
                  className="record-open"
                  disabled={r.archived}
                  onClick={() => void ctx.switchProject(r.id)}
                >
                  <i>
                    <File size={18} />
                  </i>
                  <span>
                    <b>{r.name}</b>
                    <small>
                      {fmt(r.updated_at)} · {r.publication ? 'Publication v' + r.edition : 'Brouillon'}
                    </small>
                  </span>
                </button>
                <div className="flex items-center gap-1">
                  {r.publication && (
                    <a
                      className="icon"
                      aria-label="Ouvrir la publication"
                      target="_blank"
                      rel="noreferrer"
                      href={linkTo('?publication=' + r.id)}
                    >
                      <ExternalLink />
                    </a>
                  )}
                  {r.archived ? (
                    <>
                      <button className="icon" aria-label="Restaurer" onClick={() => void mutate(r, 'restore')}>
                        <RotateCcw />
                      </button>
                      <button className="icon" aria-label="Supprimer le projet" onClick={() => setTarget(r)}>
                        <Trash2 />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="icon"
                        aria-label="Ouvrir le projet"
                        onClick={() => void ctx.switchProject(r.id)}
                      >
                        <Pencil />
                      </button>
                      <button
                        className="icon"
                        title="Archiver"
                        aria-label="Archiver le projet"
                        onClick={() => setTarget(r)}
                      >
                        <Archive />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-2 mt-7">
              <button className="secondary" onClick={() => ctx.setDialog('clone')}>
                <Copy size={16} />
                Dupliquer le projet actif
              </button>
              <button className="secondary" onClick={() => ctx.setPanel('exports')}>
                Exporter
              </button>
            </div>
          </div>
          {target && (
            <Modal
              title={target.archived ? 'Supprimer le projet ?' : 'Archiver le projet ?'}
              close={() => setTarget(null)}
            >
              <p>
                {target.name} ·{' '}
                {target.archived
                  ? 'Cette opération est définitive.'
                  : 'La publication sera retirée et le brouillon conservé.'}
              </p>
              <button
                className="danger"
                disabled={busy}
                onClick={() => void mutate(target, target.archived ? 'delete' : 'archive')}
              >
                {target.archived ? 'Supprimer définitivement' : 'Confirmer l’archivage'}
              </button>
            </Modal>
          )}
        </Tool>
      )}
      {ctx.dialog && <CreateDialog ctx={ctx} />}
    </>
  )
}
