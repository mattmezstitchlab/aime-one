import supabase from './db-client.js'
import { headers, fail } from '../lib/gate.js'
import { catalogue } from '../lib/one-catalog.js'
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(204).end()
  headers(req, res)
  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode indisponible.' })
    return res.status(200).json(await catalogue(supabase))
  } catch (e) {
    return fail(e, res)
  }
}
