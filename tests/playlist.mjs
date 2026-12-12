import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assemble } from '../lib/one-catalog.js'
import {
  createSimulation,
  transition,
  actorOf,
  visibleMusic,
  queue,
  rundown,
  usage,
} from '../lib/simulation.js'
import { changeInstrument, neutralSite } from '../lib/universes.js'
const cat = assemble(JSON.parse(readFileSync('docs/catalogue-one.json', 'utf8')))
const seed = cat.playlist
const original = JSON.stringify(seed)
const isolated = createSimulation(seed)
let s = createSimulation(seed)
const send = (cmd, result = 'ok') => {
  const before = s.data
  s = transition(s, cmd)
  const e = s.log.at(-1)
  assert.equal(e.result, result, `${JSON.stringify(cmd)} → ${e.label}`)
  if (result !== 'ok') assert.equal(s.data, before)
  return e
}
const visible = (id, actor) => visibleMusic(s.data, actorOf(s.data, actor)).some((t) => t.id === id)
const ref = 'example-local'
const request = {
  op: 'propose',
  id: ref,
  actor: 'guest-1',
  title: 'Essai isolé',
  artist: 'ONE',
  moment: 'welcome',
}
send({ ...request, title: '' }, 'error')
send(request)
assert(visible(ref, 'owner') && visible(ref, 'guest-1') && !visible(ref, 'guest-2') && !visible(ref, 'dj'))
assert.equal(usage(s.data, 'guest-1'), 3)
send({ ...request, title: 'Hors limite' }, 'denied')
send({ op: 'approve', actor: 'guest-1', track: ref }, 'denied')
send({ op: 'approve', actor: 'owner', version: 0, track: ref }, 'conflict')
send({ op: 'reject', actor: 'owner', track: ref, reason: 'Changement de thème' })
assert.equal(usage(s.data, 'guest-1'), 2)
assert(!visible(ref, 'dj'))
send({ op: 'undo' })
send({ op: 'redo' })
send({ op: 'reopen', actor: 'owner', track: ref })
send({ op: 'rule', field: 'validation', value: 'organizer' })
send({ op: 'approve', actor: 'owner', track: ref }, 'denied')
send({ op: 'approve', actor: 'org', track: ref })
assert(visible(ref, 'dj'))
send({ op: 'move', actor: 'dj', track: ref, direction: -1 })
assert.equal(queue(s.data, 'welcome')[0].id, ref)
send({ op: 'assign', actor: 'dj', track: ref, moment: 'party' })
assert.equal(queue(s.data, 'party').at(-1).id, ref)
send({ op: 'note', actor: 'dj', track: ref, value: 'Transition de 4 mesures' })
assert.equal(rundown(s.data).at(-1).track.note, 'Transition de 4 mesures')
send({ op: 'play', actor: 'dj', track: ref }, 'denied')
send({ op: 'permission', target: 'dj', key: 'prepare' })
send({ op: 'prepare', actor: 'dj', track: ref }, 'denied')
send({ op: 'permission', target: 'dj', key: 'prepare' })
send({ op: 'prepare', actor: 'dj', track: ref })
send({ op: 'play', actor: 'dj', track: ref })
assert.equal(s.data.music.find((t) => t.id === ref).status, 'played')
send({ op: 'rule', field: 'limit', value: 6 })
send({ op: 'rule', field: 'validation', value: 'auto' })
send({ op: 'propose', track: 'PL-09', actor: 'guest-1', moment: 'party' })
assert(visible('PL-09', 'dj'))
send({ op: 'propose', track: 'PL-09', actor: 'guest-2', moment: 'dinner' }, 'conflict')
send({ op: 'rule', field: 'open', value: false })
send({ op: 'propose', track: 'PL-02', actor: 'guest-2', moment: 'dinner' }, 'denied')
send({ op: 'moments', actor: 'owner', value: s.data.moments.slice(1) }, 'conflict')
send({ op: 'actor', target: 'guest-1', org: 'guests', name: 'Invitée test' })
send({ op: 'edit', track: ref, title: 'Nouvel essai', artist: 'ONE' })
assert.equal(rundown(s.data).at(-1).track.title, 'Afterglow')
assert(
  s.log.every(
    (e) => e.at && e.who && e.label && e.subject && e.rule && e.permission && e.validator && e.views.length,
  ),
)
assert(!isolated.data.music.some((t) => t.id === ref))
assert.equal(original, JSON.stringify(seed))
const draft = neutralSite(cat, 'Espace de test')
const installed = changeInstrument(
  draft,
  {
    kind: 'instrument',
    operation: 'install',
    resource: 'playlist',
    approved: true,
    targetVersion: '1.0.0',
    expectedPin: null,
    settings: { quota: '5', validation: 'organizer' },
  },
  cat,
)
const settings = installed.library.instruments.find((p) => p.id === 'playlist').settings
assert.equal(createSimulation(seed, settings).data.rules.limit, 5)
const blank = createSimulation(seed, settings, false, false)
assert.equal(blank.log.length, 0)
assert.equal(visibleMusic(blank.data, actorOf(blank.data, 'dj')).length, 0)
send({ op: 'rule', field: 'linked', value: false })
assert(!visible(ref, 'dj'))
send({ op: 'note', actor: 'dj', track: ref, value: 'Interdit' }, 'denied')
send({ op: 'rule', field: 'linked', value: true })
assert(visible(ref, 'dj'))
assert.deepEqual(draft.content, installed.content)
assert(!JSON.stringify(installed).includes('Essai isolé'))
console.log(
  'Playlist : cycle des propositions, quotas, autorisations fictives, classement, conflit, historique, annulation et isolation vérifiés sans service distant.',
)
