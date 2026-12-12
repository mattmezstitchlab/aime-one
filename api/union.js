import supabase from './db-client.js'
import { headers, fail } from '../lib/gate.js'
import { catalogue } from '../lib/one-catalog.js'
import { unionCatalogue, protocol } from '../lib/union.js'
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(204).end()
  headers(req, res)
  // No session, opaque tokens or workspace payloads are accepted by this public port.
  if (req.method !== 'GET')
    return res.status(501).json({
      protocol,
      connected: false,
      error: 'UNION non connecté. Seul le catalogue public est disponible.',
    })
  if (
    Object.keys(req.query).some(
      (k) =>
        !['schemas', 'activity', 'engine'].includes(k) ||
        typeof req.query[k] !== 'string' ||
        req.query[k].length > 300,
    )
  )
    return res.status(400).json({ error: 'Filtres admis : schemas, activity, engine.' })
  try {
    return res.status(200).json(unionCatalogue(await catalogue(supabase), req.query))
  } catch (e) {
    return fail(e, res)
  }
}
