// Proposed boundary, with no network, account creation or storage of its own. Only a trusted
// server adapter may resolve an identity, check an ACL and operate on the authoritative space.
import { supports, checkedSettings, resolveDependencies } from './instruments.js'
import { links } from './model.js'
export const protocol = 'aime-one/union/v1'
const operations = [
  'editor:open',
  'draft:read',
  'draft:write',
  'preview:read',
  'draft:validate',
  'publish:confirm',
  'history:read',
  'collection:read',
  'collection:write',
  'instrument:install',
  'instrument:update',
  'instrument:uninstall',
]
const surfaces = ['site', 'identity', 'pages', 'compositions', 'instruments', 'representations', 'collections']
export function unionCatalogue(cat, query = {}) {
  const activity = typeof query.activity === 'string' ? query.activity : ''
  const pack = activity && cat.universes.find((v) => v.id === activity)
  const version = query.engine || cat.version
  const keys = typeof query.schemas === 'string' ? new Set(query.schemas.split(',').map((k) => k.trim())) : null
  const instruments = cat.instruments.map((tool) => {
    const {
      id,
      name,
      description,
      version: v,
      author,
      license,
      conditions,
      contract,
      permissions,
      dependencies,
      bindings,
      parameters,
      tests,
      procedures,
      demonstration,
      compatibility,
      category,
      instrumentType,
    } = tool
    const missing = keys ? bindings.filter((b) => b.required && !keys.has(b.id)).map((b) => b.id) : []
    const state =
      tool.state === 'available' && (!supports(version, compatibility) || missing.length)
        ? 'incompatible'
        : tool.state
    return {
      id,
      name,
      description,
      version: v,
      author,
      license,
      conditions,
      contract,
      permissions,
      dependencies,
      bindings,
      parameters,
      tests,
      procedures,
      compatibility,
      category,
      instrumentType,
      demonstration: { path: demonstration.path, hint: demonstration.hint },
      state,
      missing,
      recommended: !!pack && pack.instruments.some((t) => t.id === id),
    }
  })
  return {
    protocol,
    connected: false,
    mode: 'catalogue-only',
    engine: cat.version,
    proposedOperations: operations,
    surfaces,
    schemas: Object.entries(cat.schemas).map(([id, s]) => ({
      id,
      name: s.label[0],
      titleKey: s.titleKey,
      fields: s.fields.filter((k) => k !== 'contact' && k !== 'links'),
      relations: s.fields.filter((k) => Object.hasOwn(links, k)).map((field) => ({ field, to: links[field] })),
    })),
    authorization: {
      required: ['subjectId', 'projectId', 'grantId', 'scopes', 'expiresAt', 'organizationId'],
      audience: 'aime-one',
      revocation: 'check-every-operation',
      source: 'UNION',
    },
    candidates: [
      { name: 'TIMY', sources: ['events'], native: 'timeline' },
      { name: 'Cartographie', sources: ['places'], native: 'cartography' },
      { name: 'Plan de table', sources: ['participants'], native: null },
      { name: 'Communication', sources: ['events', 'media'], native: 'communication' },
      { name: 'Budget', sources: ['finances'], native: null },
    ],
    instruments,
  }
}
function required(test, message = 'Droit non accordé pour cet espace.') {
  if (!test) throw Error(message)
}
function validId(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9_:-]{1,128}$/.test(value)
}
// Every assertion comes from the host's verified session, never from a manifest or URL.
export async function authorizeUnion(adapter, projectId, operation) {
  required(
    adapter && typeof adapter.resolveAccess === 'function' && typeof adapter.execute === 'function',
    'UNION non connecté.',
  )
  required(validId(projectId) && operations.includes(operation))
  const { identity, grant, space } = await adapter.resolveAccess(projectId)
  required(identity?.verified === true && validId(identity.id) && identity.id === grant?.subjectId)
  required(
    grant.issuer === 'UNION' && grant.audience === 'aime-one' && validId(grant.id) && grant.revoked === false,
  )
  required(
    Number.isFinite(grant.expiresAt) &&
      grant.expiresAt > Date.now() &&
      Number.isFinite(grant.issuedAt) &&
      grant.issuedAt <= Date.now() &&
      grant.expiresAt - grant.issuedAt <= 86400000,
  )
  required(
    space?.id === projectId && grant.projectId === projectId && space.organizationId === grant.organizationId,
  )
  required(
    space.ownerId === identity.id ||
      (Array.isArray(space.collaborators) && space.collaborators.includes(identity.id)),
  )
  if (space.organizationId !== null)
    required(
      validId(space.organizationId) &&
        Array.isArray(identity.organizations) &&
        identity.organizations.includes(space.organizationId) &&
        Array.isArray(space.orgPermissions) &&
        space.orgPermissions.includes(operation),
    )
  required(
    Array.isArray(grant.scopes) &&
      grant.scopes.includes(operation) &&
      Array.isArray(space.permissions) &&
      space.permissions.includes(operation),
  )
  const intersect = (a, b) =>
    Array.isArray(a) && Array.isArray(b) ? a.filter((k) => validId(k) && b.includes(k)) : []
  const scopes = intersect(grant.scopes, space.permissions).filter(
    (s) => !space.organizationId || space.orgPermissions.includes(s),
  )
  const collections = intersect(grant.collections, space.collections)
  return {
    projectId,
    subjectId: identity.id,
    grantId: grant.id,
    organizationId: space.organizationId,
    collections,
    revision: space.revision,
    scopes,
    instruments: intersect(grant.instruments, space.instruments),
    surfaces: intersect(grant.surfaces, space.surfaces).filter((k) => surfaces.includes(k)),
  }
}
export async function openInAimeOne(adapter, projectId) {
  const access = await authorizeUnion(adapter, projectId, 'editor:open')
  // References only. The future host must provide a projection and persistence port, not a copy.
  return {
    projectId,
    surfaces: access.surfaces,
    collections: access.collections,
    async execute(operation, request = {}) {
      required(
        typeof operation === 'string' && !operation.startsWith('instrument:') && operation !== 'editor:open',
      )
      const current = await authorizeUnion(adapter, projectId, operation)
      required(
        current.grantId === access.grantId &&
          current.subjectId === access.subjectId &&
          current.organizationId === access.organizationId &&
          current.scopes.includes('editor:open'),
      )
      const args = {}
      if (operation.startsWith('collection:')) {
        required(current.surfaces.includes('collections') && current.collections.includes(request.collection))
        args.collection = request.collection
      }
      if (operation.endsWith(':write')) {
        required(current.surfaces.includes(request.surface) && request.surface !== 'instruments')
        required((request.surface === 'collections') === operation.startsWith('collection:'))
        required(request.patch && typeof request.patch === 'object' && !Array.isArray(request.patch))
        args.surface = request.surface
        args.patch = request.patch
      }
      if (operation === 'publish:confirm') {
        required(request.explicit === true && validId(request.validationId))
        args.validationId = request.validationId
      }
      if (operation.endsWith(':write') || operation === 'publish:confirm' || operation === 'draft:validate')
        required(request.revision != null && request.revision === current.revision, 'Révision périmée.')
      return adapter.execute({ ...current, operation, args })
    },
  }
}
export async function installInUnion(adapter, projectId, request, cat) {
  const operation = request.operation
  required(
    ['instrument:install', 'instrument:update', 'instrument:uninstall'].includes(operation) &&
      request.confirmed === true,
  )
  const access = await authorizeUnion(adapter, projectId, operation)
  const tool = cat.instruments.find((t) => t.id === request.instrumentId)
  required(
    tool?.ready &&
      tool.version === request.version &&
      access.revision != null &&
      access.revision === request.revision,
  )
  required(access.surfaces.includes('instruments') && access.instruments.includes(tool.id))
  if (operation !== 'instrument:uninstall') {
    for (const dep of resolveDependencies(cat, tool.id)) {
      required(access.instruments.includes(dep.id))
      required(
        dep.bindings.every(
          (b) =>
            !b.required ||
            (access.collections.includes(b.id) && access.scopes.includes('read:visible:' + b.id)),
        ),
      )
      required(
        dep.permissions.filter((p) => !p.startsWith('read:visible:')).every((p) => access.scopes.includes(p)),
      )
    }
  }
  const collections = access.collections.filter(
    (k) => access.scopes.includes('read:visible:' + k) && tool.bindings.some((b) => b.id === k),
  )
  return adapter.execute({
    ...access,
    collections,
    operation,
    args: {
      instrumentId: tool.id,
      version: tool.version,
      contract: tool.contract,
      settings: checkedSettings(tool.id, request.settings),
      target: 'draft',
    },
  })
}
