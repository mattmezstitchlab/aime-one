import supabase from './db-client.js'
import { randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { space, sameOrigin, headers, validId, fail, http, check } from '../lib/gate.js'
import { catalogue } from '../lib/one-catalog.js'
import { openVault, publicSpace, indexPublication, issueInvite, redeemInvite } from '../lib/vault.js'
import {
  applyResource,
  changeInstrument,
  createProjectFromUniverse,
  emptyManager,
  neutralSite,
  saveVersion,
  restoreVersion,
} from '../lib/universes.js'
import { schemas } from '../lib/factories.js'
import { cleanSite, publicSite, releaseOf, structure, fromBundle } from '../lib/model.js'
import { protectDraft, readPrivate, reveal, seal } from '../lib/envelopes.js'
import { checkedTrial } from '../lib/trial.js'
function summary({ id, origin, revision, edition, archived, updated_at }) {
  return { id, origin, revision, edition, archived, updated_at }
}
function find(list, id) {
  validId(id)
  const row = list.find((r) => r.id === id)
  if (!row) http(404, 'Projet introuvable dans cet espace.')
  return row
}
async function registry(scope, session) {
  const { value } = await openVault(supabase, 'manager', scope, null)
  return value ? reveal(value, 'manager', scope, 'registry', session) : emptyManager()
}
function history(row, scope, session) {
  return row.history ? reveal(row.history, 'versions', scope, row.id, session) : []
}
function safeName(name) {
  if (typeof name !== 'string' || !name.trim() || name.length > 140)
    http(400, 'Nom du projet requis (140 caractères max.).')
  return name.trim()
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(204).end()
  headers(req, res)
  try {
    if (req.method === 'GET' && req.query.publication) {
      const scope = await publicSpace(supabase, req.query.publication)
      const { value } = await openVault(supabase, 'projects', scope, [])
      const data = find(value, req.query.publication)
      if (!data.published || data.archived) http(404, 'Cette publication est indisponible.')
      const site = reveal(data.published, 'published', scope, data.id + ':' + data.edition)
      return res.status(200).json({ site: publicSite(site, schemas), edition: data.edition })
    }
    if (req.method === 'POST' && req.body?.action === 'redeem') {
      sameOrigin(req)
      const view = await redeemInvite(supabase, req.body.token)
      return res.status(200).json({ site: publicSite(view, schemas) })
    }
    const { scope, session } = space(req, res, req.method === 'GET' && !req.query.id)
    const [vault, manager] = await Promise.all([
      openVault(supabase, 'projects', scope, []),
      req.query.workspace || ['from-universe', 'resource', 'trial'].includes(req.body?.action)
        ? registry(scope, session)
        : null,
    ])
    const list = vault.value
    if (req.method === 'GET') {
      if (req.query.id) {
        const row = find(list, req.query.id),
          { draft, published } = readPrivate(row, scope, session)
        const versions = history(row, scope, session).map(({ id, name, at }) => ({ id, name, at }))
        return res
          .status(200)
          .json({ ...summary(row), draft, published, versions, inviteUntil: row.invitation?.expires })
      }
      const projects = list
        .map((row) => {
          const { draft, published } = readPrivate(row, scope, session)
          return {
            ...summary(row),
            name: draft.content.name,
            publication: published?.content.name || null,
            cover: draft.hero.visible ? draft.hero.frames[0]?.id : null,
            library: {
              instruments: draft.library?.instruments || [],
              universes: (draft.library?.universes || []).map(({ id, version }) => ({ id, version })),
              tone: draft.style.tone,
            },
            universeName: draft.library?.universes.map((u) => u.name).join(' + '),
          }
        })
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      return res.status(200).json(manager ? { projects, manager } : projects)
    }
    const b = req.body
    // The capability and server vault establish ownership. A remote space or role cannot be asserted by a client.
    if (
      ['role', 'actor', 'grant', 'subjectId', 'organizationId', 'workspaceId', 'union', 'spaceId'].some((key) =>
        Object.hasOwn(b, key),
      )
    )
      http(403, 'Accès externe non autorisé.')
    if (req.method === 'POST') {
      const cat = await catalogue(supabase),
        catalog = cat.models
      const starter = catalog.find((m) => m.id === 'starter').site
      let origin = b.origin
      let site
      if (b.action === 'trial') {
        const reference = cat.examples.concat(catalog).find((x) => x.id === b.baseId)
        if (!reference) http(400, 'Le projet de départ doit être un démonstrateur ou un modèle.')
        origin = reference.origin || reference.id
        site = check(() => checkedTrial(reference.site, b, cat, manager))
      } else if (b.action === 'blank' || b.action === 'from-universe' || b.action === 'resource') {
        origin = 'starter'
        const name = safeName(b.name)
        site = check(() =>
          b.action === 'from-universe'
            ? createProjectFromUniverse(manager, b.universes, name, cat)
            : neutralSite(cat, name),
        )
        if (b.action === 'resource')
          site = check(() =>
            b.kind === 'instrument'
              ? changeInstrument(site, { ...b, expectedPin: null }, cat)
              : applyResource(site, b.kind, b.resource, cat, manager),
          )
      } else if (b.action === 'duplicate') {
        const source = readPrivate(find(list, b.id), scope, session)
        origin = source.origin
        site = publicSite(source.draft, schemas)
        site.content.name = safeName(b.name)
      } else if (b.action === 'import') {
        origin = catalog.some((m) => m.id === b.bundle?.project?.origin) ? b.bundle.project.origin : 'starter'
        site = check(() => publicSite(fromBundle(b.bundle, schemas), schemas))
        site.content.name = site.content.name.slice(0, 124) + ' (importé)'
      } else if (b.action === 'clone') {
        const source = b.id ? readPrivate(find(list, b.id), scope, session) : null
        const model = catalog.find((m) => m.id === origin)
        if (!source && !model) http(404, 'Modèle inconnu.')
        if (source) origin = source.origin
        const name = String(b.name ?? '').trim()
        if (!name) http(400, 'Saisissez un nom.')
        if (b.structure) {
          site = structure(source?.draft || model.site, starter, name, schemas)
        } else {
          const pub = source ? source.published : model.site
          if (!pub || source?.archived) http(400, 'Seule une publication active peut être copiée.')
          site = publicSite(pub, schemas)
          site.content.name = name
        }
      } else if (b.action === 'fork' && catalog.some((m) => m.id === origin)) site = b.site
      else http(400, 'Opération non valide.')
      const draft = check(() => cleanSite(site, schemas))
      const record = {
        id: randomUUID(),
        origin,
        draft,
        revision: 1,
        edition: 0,
        archived: false,
        updated_at: new Date().toISOString(),
      }
      record.draft = protectDraft(record, scope, session)
      await indexPublication(supabase, record.id, scope)
      await vault.commit([record, ...list])
      return res.status(201).json(summary(record))
    }
    if (req.method === 'PUT' || req.method === 'DELETE') {
      const record = find(list, b.id),
        old = readPrivate(record, scope, session)
      if (b.revision !== old.revision) http(409, 'Version modifiée ailleurs. Rechargez avant de continuer.')
      if (req.method === 'DELETE') {
        if (!old.archived) http(409, 'Archivez le projet avant de le supprimer.')
        await vault.commit(list.filter((r) => r.id !== old.id))
        return res.status(200).json({ ok: true })
      }
      if (old.archived && b.action !== 'restore') http(409, 'Ce projet est archivé.')
      const delta = { revision: old.revision + 1, updated_at: new Date().toISOString() }
      let token
      function checkpoint(name) {
        const next = check(() => saveVersion(history(old, scope, session), old.draft, name, schemas))
        delta.history = seal(next, 'versions', scope, old.id, session)
      }
      switch (b.action) {
        case 'issue': {
          const invitation = issueInvite(old, publicSite(old.draft, schemas))
          token = invitation.token
          delta.invitation = invitation.invitation
          break
        }
        case 'revoke':
          delta.invitation = null
          break
        case 'rename':
          delta.draft = { ...old.draft, content: { ...old.draft.content, name: safeName(b.name) } }
          break
        case 'checkpoint':
          checkpoint(b.name)
          break
        case 'revert': {
          delta.draft = check(() => restoreVersion(history(old, scope, session), b.version, schemas))
          checkpoint('Avant restauration')
          break
        }
        case 'instrument': {
          const cat = await catalogue(supabase)
          delta.draft = check(() => changeInstrument(old.draft, b, cat))
          const verb = {
            install: 'installation',
            uninstall: 'désinstallation',
            configure: 'configuration',
            update: 'mise à jour',
          }[b.operation]
          checkpoint('Avant ' + verb + ' · ' + cat.instruments.find((t) => t.id === b.resource).name)
          break
        }
        case 'trial': {
          const cat = await catalogue(supabase)
          delta.draft = check(() => checkedTrial(old.draft, b, cat, manager))
          checkpoint('Avant installation · Essayer +')
          break
        }
        case 'resource': {
          const cat = await catalogue(supabase)
          delta.draft = check(() =>
            b.kind === 'instrument'
              ? changeInstrument(old.draft, b, cat)
              : applyResource(old.draft, b.kind, b.resource, cat, manager),
          )
          checkpoint('Avant installation · ' + String(b.resource).slice(0, 60))
          break
        }
        case 'save':
          delta.draft = check(() => cleanSite(b.site, schemas))
          if (!isDeepStrictEqual(delta.draft.library, cleanSite(old.draft, schemas).library))
            http(403, 'Utilisez le gestionnaire pour modifier les installations.')
          break
        case 'publish':
          checkpoint('Publication v' + (old.edition + 1))
          Object.assign(delta, releaseOf(old.draft, old.edition, schemas))
          break
        case 'withdraw':
          delta.published = null
          break
        case 'archive':
          delta.archived = true
          delta.invitation = null
          delta.published = null
          break
        case 'restore':
          delta.archived = false
          break
        default:
          http(400, 'Action inconnue.')
      }
      delta.draft = protectDraft({ ...old, ...delta }, scope, session)
      if (delta.published)
        delta.published = seal(delta.published, 'published', scope, old.id + ':' + delta.edition)
      Object.assign(record, delta)
      await vault.commit(list)
      return res.status(200).json({ ...summary(record), token })
    }
    return res.status(405).json({ error: 'Méthode indisponible.' })
  } catch (e) {
    return fail(e, res)
  }
}
