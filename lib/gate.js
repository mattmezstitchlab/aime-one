import { randomBytes, createHash } from 'node:crypto'
export function headers(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0')
  res.setHeader('Vary', 'Cookie, Authorization')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('X-Content-Type-Options', 'nosniff')
}
export function http(status, message) {
  const e = new Error(message)
  e.status = status
  throw e
}
export function validId(s) {
  if (typeof s !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s))
    http(400, 'Identifiant non valide.')
  return s
}
export function sameOrigin(req) {
  const origin = req.headers.origin
  if (req.method !== 'GET') {
    if ((origin && origin !== `https://${req.headers.host}`) || req.headers['sec-fetch-site'] === 'cross-site')
      http(403, 'Origine non autorisée.')
    if (!String(req.headers['content-type']).startsWith('application/json')) http(415, 'Corps JSON requis.')
    if (!req.body || JSON.stringify(req.body).length > 1050000)
      http(400, 'Requête manquante ou trop volumineuse.')
  }
}
export function space(req, res, create = false) {
  sameOrigin(req)
  let key = String(req.headers.cookie || '').match(/(?:^|;\s*)__Host-aime-one=([\da-f]{64})(?:;|$)/)?.[1]
  if (!key && create) {
    key = randomBytes(32).toString('hex')
    res.setHeader(
      'Set-Cookie',
      `__Host-aime-one=${key}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=2592000`,
    )
  }
  if (!key) http(401, 'Session absente. Autorisez le cookie de session et rechargez AIME ONE.')
  return {
    scope: createHash('sha256')
      .update('one:workspace:' + key)
      .digest('hex'),
    session: key,
  }
}
export function check(fn) {
  try {
    return fn()
  } catch (e) {
    http(400, e.message || 'Structure non valide.')
  }
}
export function fail(e, res) {
  if (e.status && e.status < 500) return res.status(e.status).json({ error: e.message })
  console.error('API error:', e.code || e.name)
  return res.status(500).json({ error: 'Le service AIME ONE ne répond pas. Réessayez dans quelques instants.' })
}
