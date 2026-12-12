import supabase from './db-client.js'
import { randomUUID } from 'node:crypto'
import { headers, space, fail, http, validId } from '../lib/gate.js'
import { scenarios as arena, sourceHash } from '../lib/factories.js'
import { addedScenarios } from '../lib/universes.js'
import { openVault } from '../lib/vault.js'
import { seal, reveal } from '../lib/envelopes.js'
const scenarios = [...arena, ...addedScenarios]
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(204).end()
  headers(req, res)
  try {
    const { scope, session } = space(req, res)
    const vault = await openVault(supabase, 'health', scope, [])
    if (req.method === 'GET') {
      const kind = req.query.probe ? 'probe' : 'suite'
      const data = vault.value
        .filter((r) => r.kind === kind && (!req.query.probe || r.id === validId(req.query.probe)))
        .slice(0, 60)
      return res.status(200).json(
        data.map((row) => ({
          ...row,
          results: reveal(
            row.results,
            kind,
            scope,
            row.id + ':' + row.build + ':' + Date.parse(row.at),
            session,
          ),
        })),
      )
    }
    if (req.method === 'POST') {
      const b = req.body
      const kind = b.kind === 'probe' ? 'probe' : 'suite'
      let results
      if (kind === 'probe') results = { nonce: validId(b.nonce) }
      else {
        if (!Array.isArray(b.results) || b.results.length !== scenarios.length)
          http(400, `La série doit comporter les ${scenarios.length} mesures.`)
        results = scenarios.map(({ id }) => {
          const m = b.results.find((x) => x.id === id)
          if (!m || !['ok', 'error', 'offline'].includes(m.status) || !Number.isFinite(m.ms) || m.ms < 0)
            http(400, 'Mesure invalide.')
          return { id, status: m.status, ms: Math.round(m.ms), detail: String(m.detail || '').slice(0, 420) }
        })
      }
      const row = {
        kind,
        id: randomUUID(),
        at: new Date().toISOString(),
        build: 'AIME ONE · Playlist / ' + sourceHash.slice(0, 8),
      }
      const box = seal(results, kind, scope, row.id + ':' + row.build + ':' + Date.parse(row.at), session)
      await vault.commit(
        [
          { ...row, results: box },
          ...vault.value.filter((r) => r.kind !== 'probe' || Date.now() - Date.parse(r.at) < 600000),
        ].slice(0, 65),
      )
      return res.status(201).json(row)
    }
    if (req.method === 'DELETE') {
      const id = validId(req.body.id)
      await vault.commit(vault.value.filter((r) => r.kind !== 'probe' || r.id !== id))
      return res.status(200).json({ ok: true })
    }
    return res.status(405).json({ error: 'Méthode indisponible.' })
  } catch (e) {
    return fail(e, res)
  }
}
