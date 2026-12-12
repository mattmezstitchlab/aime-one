// Execute the shipped request adapter with the Cloudflare runtime. No credentials or internet calls.
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import { readFileSync } from 'node:fs'
import { randomBytes, randomUUID } from 'node:crypto'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { approvedDigest } from '../lib/one-catalog.js'
import { appendTrial, trialRecipe } from '../lib/trial.js'
const cfg = JSON.parse(readFileSync('wrangler.jsonc'))
const output = await build({
  entryPoints: [cfg.main],
  platform: 'node',
  target: 'es2022',
  format: 'esm',
  bundle: true,
  write: false,
})
const example = readFileSync('docs/catalogue-one.json', 'utf8')
const snapshot = readFileSync('dist/runtime/catalogue.json', 'utf8')
const objects = new Map([['official/' + approvedDigest + '.json', example]])
// An isolated Storage transport fixture, not a second application or a live Supabase/Cloudflare tenant.
async function storage(req) {
  const url = new URL(req.url)
  assert.equal(url.hostname, 'storage.invalid')
  const path = decodeURIComponent(url.pathname).replace('/storage/v1/object/', '')
  if (path.startsWith('list/')) {
    const { prefix, limit } = await req.json()
    const values = [...objects.keys()]
      .filter((k) => k.startsWith(prefix + '/'))
      .sort()
      .reverse()
      .slice(0, limit)
      .map((k) => ({ name: k.split('/').at(-1) }))
    return Response.json(values)
  }
  const key = path.replace(/^aime-one-private\/?/, '')
  if (req.method === 'GET')
    return objects.has(key)
      ? new Response(objects.get(key), { headers: { 'Content-Type': 'application/json' } })
      : Response.json({ error: 'absent', message: 'absent', statusCode: 404 }, { status: 404 })
  if (req.method === 'POST') {
    if (objects.has(key)) return Response.json({ message: 'duplicate', statusCode: 409 }, { status: 409 })
    objects.set(key, await req.text())
    return Response.json({ Key: key })
  }
  if (req.method === 'DELETE') {
    const { prefixes } = await req.json()
    for (const id of prefixes) objects.delete(id)
    return Response.json([])
  }
  throw Error('Accès réseau interdit.')
}
async function run(server) {
  const bindings = server
    ? {
        NEXT_PUBLIC_SUPABASE_URL: 'https://storage.invalid',
        SUPABASE_SERVICE_ROLE_KEY: randomBytes(32).toString('hex'),
      }
    : {}
  const mf = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: output.outputFiles[0].text,
      compatibilityDate: cfg.compatibility_date,
      compatibilityFlags: cfg.compatibility_flags,
      bindings,
      outboundService: storage,
      serviceBindings: {
        ASSETS: (r) =>
          new Response(
            new URL(r.url).pathname === '/runtime/catalogue.json' ? snapshot : readFileSync('dist/index.html'),
          ),
      },
    }),
  )
  const host = 'https://aime.invalid'
  let cookie = ''
  async function call(path, method = 'GET', data, status = 200, owner = true) {
    const r = await mf.dispatchFetch(host + '/api/' + path, {
      method,
      headers: { origin: host, cookie: owner ? cookie : '', 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    })
    if (r.headers.has('set-cookie') && owner) {
      cookie = r.headers.get('set-cookie').split(';')[0]
      assert.match(r.headers.get('set-cookie'), /HttpOnly/)
    }
    const out = await r.json()
    assert.equal(r.status, status, method + ' /api/' + path + ' · ' + (out.error || r.status))
    return out
  }
  try {
    assert.match(await (await mf.dispatchFetch(host + '/')).text(), /AIME ONE/)
    assert.equal((await mf.dispatchFetch(host + '/kit/aime-studio.zip')).status, 404)
    assert.equal((await mf.dispatchFetch(host + '/kit/SHA256SUMS')).status, 404)
    const cat = await call('catalogue')
    assert.equal(cat.scenarios.length, 21)
    const remote = await call('union')
    assert.equal(remote.connected, false)
    assert(!JSON.stringify(remote).includes('Camille'))
    await call('union', 'POST', {}, 501)
    await call('union?project=x', 'GET', null, 400)
    if (!server) {
      await call('projects', 'GET', null, 503)
      assert.equal(objects.size, 1)
      console.log(
        'workerd sans secret : page, catalogue public, contrat UNION non connecté, aucune écriture privée.',
      )
      return
    }
    const env = await call('projects?workspace=1')
    assert.deepEqual(env.projects, [])
    await call('universes', 'PUT', { action: 'install', id: 'mariage' })
    assert((await call('universes')).installed.mariage)
    const model = cat.examples[0]
    const trial = appendTrial(
      model.site,
      cat.instruments.find((t) => t.id === 'calendar'),
      cat,
      env.manager,
    )
    const payload = { action: 'trial', baseId: model.id, steps: trialRecipe(trial), site: trial }
    await call('projects', 'POST', payload, 400)
    const { id, revision } = await call('projects', 'POST', { ...payload, approved: true }, 201)
    const draft = await call('projects?id=' + id)
    assert.equal(draft.draft.style.program, 'calendrier')
    await call('projects?id=' + id, 'GET', null, 401, false)
    const published = await call('projects', 'PUT', { action: 'publish', id, revision })
    await call('projects?publication=' + id, 'GET', null, 200, false)
    await call('projects', 'PUT', { action: 'publish', id, revision }, 409)
    await call('projects', 'PUT', { action: 'publish', id, revision: published.revision, role: 'owner' }, 403)
    const nonce = randomUUID()
    const probe = await call('health', 'POST', { kind: 'probe', nonce }, 201)
    assert.equal((await call('health?probe=' + probe.id))[0].results.nonce, nonce)
    await call('health', 'DELETE', { id: probe.id })
    assert.deepEqual(await call('health?probe=' + probe.id), [])
    const archived = await call('projects', 'PUT', { action: 'archive', id, revision: published.revision })
    await call('projects', 'DELETE', { id, revision: archived.revision })
    assert.deepEqual(await call('projects'), [])
    console.log(
      'workerd + client Supabase, transport Storage isolé : 5 routes, cookie, installation validée, protection, publication, refus, contrôle et suppression vérifiés.',
    )
  } finally {
    await mf.dispose()
  }
}
await run(false)
await run(true)
