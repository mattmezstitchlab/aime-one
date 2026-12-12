// Protection supplémentaire de recette : aucun texte du brouillon ou du registre en clair
// dans les lignes techniques. La clé de session n'est jamais insérée en base.
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'

function derived(purpose, audience, session) {
  const appKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!appKey || appKey === process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    throw Error('La clé serveur de recette est absente.')
  if (purpose !== 'published' && !session) throw Error('Session de recette absente.')
  return hkdfSync('sha256', appKey, session || 'public', `aime/studio/v1/${purpose}/${audience}`, 32)
}
export function seal(data, purpose, scope, id, session) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', derived(purpose, scope, session), iv)
  cipher.setAAD(Buffer.from(purpose + ':' + id))
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()])
  return {
    v: 1,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    box: encrypted.toString('base64'),
  }
}
export function reveal(payload, purpose, scope, id, session) {
  if (payload?.v !== 1 || !payload.tag || !payload.iv || !payload.box) throw Error('Enveloppe invalide')
  const decipher = createDecipheriv(
    'aes-256-gcm',
    derived(purpose, scope, session),
    Buffer.from(payload.iv, 'base64'),
  )
  decipher.setAAD(Buffer.from(purpose + ':' + id))
  decipher.setAuthTag(Buffer.from(payload.tag, 'base64'))
  return JSON.parse(
    Buffer.concat([decipher.update(Buffer.from(payload.box, 'base64')), decipher.final()]).toString('utf8'),
  )
}
export function protectDraft(project, scope, session) {
  const { id, origin, revision, archived, edition, draft } = project
  return seal(draft, 'draft', scope, [id, origin, revision, archived, edition].join(':'), session)
}
export function readPrivate(project, scope, session) {
  const { id, origin, revision, archived, edition } = project
  return {
    ...project,
    draft: reveal(project.draft, 'draft', scope, [id, origin, revision, archived, edition].join(':'), session),
    published: project.published ? reveal(project.published, 'published', scope, id + ':' + edition) : null,
  }
}
