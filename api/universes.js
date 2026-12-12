import supabase from './db-client.js'
import { headers, space, check, fail, http } from '../lib/gate.js'
import { catalogue } from '../lib/one-catalog.js'
import { openVault } from '../lib/vault.js'
import { seal, reveal } from '../lib/envelopes.js'
import { isDeepStrictEqual } from 'node:util'
import {
  emptyManager,
  validateUniverse,
  registerUniverse,
  installUniverse,
  uninstallUniverse,
  updateUniverse,
  exportUniverse,
} from '../lib/universes.js'
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(204).end()
  headers(req, res)
  try {
    const { scope, session } = space(req, res)
    const vault = await openVault(supabase, 'manager', scope, null)
    let reg = vault.value ? reveal(vault.value, 'manager', scope, 'registry', session) : emptyManager()
    if (req.method === 'GET' && !req.query.export) return res.status(200).json(reg)
    const cat = await catalogue(supabase)
    if (req.method === 'GET')
      return res.status(200).json(check(() => exportUniverse(reg, req.query.export, cat)))
    const b = req.body
    if (req.method === 'POST' && b.action === 'validate') {
      const native = cat.universes.some((m) => isDeepStrictEqual(b.manifest, m))
      return res.status(200).json({ ...validateUniverse(b.manifest, cat, native), native })
    }
    if (req.method === 'POST' && b.action === 'register')
      reg = check(() => registerUniverse(reg, b.manifest, cat))
    else if (req.method === 'DELETE' && b.action === 'uninstall')
      reg = check(() => uninstallUniverse(reg, b.id, cat))
    else if (req.method === 'PUT') {
      if (b.action === 'install') reg = check(() => installUniverse(reg, b.id, cat))
      else if (b.action === 'update') reg = check(() => updateUniverse(reg, b.manifest, cat))
      else if (b.action === 'theme' && ['light', 'dark', 'auto'].includes(b.value)) reg.theme = b.value
      else if (b.action === 'favorite' && typeof b.id === 'string' && /^[a-z0-9-]{1,65}$/.test(b.id))
        reg.favorites = reg.favorites.includes(b.id)
          ? reg.favorites.filter((id) => id !== b.id)
          : [b.id, ...reg.favorites].slice(0, 200)
      else if (b.action === 'propose' && cat.plans.some((p) => p.id === b.id)) {
        const areas = ['engine', 'universes', 'extensions', 'cloud']
        if (!areas.every((k) => ['pending', 'requested', 'excluded'].includes(b.rights?.[k])))
          http(400, 'Droits invalides.')
        reg.licenses[b.id] = {
          version: (reg.licenses[b.id]?.version || 0) + 1,
          status: 'proposal',
          at: new Date().toISOString(),
          rights: Object.fromEntries(areas.map((k) => [k, b.rights[k]])),
        }
      } else http(400, 'Opération non prise en charge.')
    } else http(405, 'Opération non prise en charge.')
    await vault.commit(seal(reg, 'manager', scope, 'registry', session))
    return res.status(req.method === 'POST' ? 201 : 200).json({ ok: true })
  } catch (e) {
    return fail(e, res)
  }
}
