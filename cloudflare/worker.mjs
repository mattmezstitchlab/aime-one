import { unionCatalogue, protocol } from '../lib/union.js'
// No credentials required to run the signed-off demonstration. Only the public catalogue leaves the build.
async function offline(request, env, u) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-AIME-Mode': 'autonome',
    'X-Content-Type-Options': 'nosniff',
  }
  if (u.pathname === '/api/union') {
    headers['Access-Control-Allow-Origin'] = '*'
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'GET')
      return Response.json(
        { protocol, connected: false, error: 'UNION non connecté.' },
        { status: 501, headers },
      )
    if ([...u.searchParams].some(([k, v]) => !['schemas', 'activity', 'engine'].includes(k) || v.length > 300))
      return Response.json({ error: 'Filtres invalides.' }, { status: 400, headers })
  } else if (u.pathname !== '/api/catalogue' || request.method !== 'GET')
    return Response.json(
      { error: 'Mode autonome : espace privé dans le navigateur.' },
      { status: 503, headers },
    )
  const asset = await env.ASSETS.fetch(new URL('/runtime/catalogue.json', u).href)
  if (!asset.ok) return Response.json({ error: 'Catalogue indisponible.' }, { status: 503, headers })
  const cat = await asset.json()
  return Response.json(
    u.pathname === '/api/union' ? unionCatalogue(cat, Object.fromEntries(u.searchParams)) : cat,
    { headers },
  )
}
export default {
  async fetch(request, env) {
    const u = new URL(request.url)
    if (u.pathname === '/kit/aime-studio.zip' || u.pathname === '/kit/SHA256SUMS')
      return new Response(null, { status: 404 })
    if (!u.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    if (!/^\/api\/(?:catalogue|projects|universes|health|union)$/.test(u.pathname))
      return Response.json({ error: 'Route inconnue.' }, { status: 404 })
    try {
      if (!env.NEXT_PUBLIC_SUPABASE_URL && !env.SUPABASE_SERVICE_ROLE_KEY) return await offline(request, env, u)
      if (
        !env.NEXT_PUBLIC_SUPABASE_URL ||
        !env.SUPABASE_SERVICE_ROLE_KEY ||
        env.SUPABASE_SERVICE_ROLE_KEY === env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      )
        throw Error('Configuration incomplète.')
      const { dispatch } = await import('../standalone/dispatch.mjs')
      const headers = Object.fromEntries(request.headers)
      headers.host = u.host
      let body
      if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
        if (Number(headers['content-length']) > 1050000)
          return Response.json({ error: 'Corps trop volumineux.' }, { status: 413 })
        const raw = await request.text()
        if (raw.length > 1050000) return Response.json({ error: 'Corps trop volumineux.' }, { status: 413 })
        try {
          body = raw ? JSON.parse(raw) : undefined
        } catch {
          return Response.json({ error: 'JSON invalide.' }, { status: 400 })
        }
      }
      return await dispatch(u.href, request.method, headers, body)
    } catch {
      return Response.json({ error: 'Service de démonstration indisponible.' }, { status: 503 })
    }
  },
}
