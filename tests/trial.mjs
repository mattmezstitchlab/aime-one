import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { assemble, fingerprint, approvedDigest } from '../lib/one-catalog.js'
import { emptyManager } from '../lib/universes.js'
import { restage, trialRecipe, appendTrial, checkedTrial, resourceContract, families } from '../lib/trial.js'
import { configurePin } from '../lib/instruments.js'
const rows = JSON.parse(readFileSync('docs/catalogue-one.json'))
assert.equal(fingerprint(rows), approvedDigest)
const c = assemble(rows),
  reg = emptyManager()
const resources = [
  ...c.instruments,
  ...c.universes.map((u) => ({ ...u, kind: 'universe' })),
  ...c.models,
  ...c.designs,
]
const pristine = JSON.stringify(c)
let count = 0
for (const r of resources) {
  const contract = resourceContract(r, c)
  assert(families[contract.category])
  assert.equal(contract.visibility, 'public')
  for (const field of [
    'id',
    'version',
    'author',
    'license',
    'compatibility',
    'dependencies',
    'permissions',
    'data',
    'parameters',
    'tests',
    'schemas',
    'procedures',
    'demonstration',
  ])
    assert(contract[field], r.name + ' · ' + field)
  if (!r.ready && r.kind === 'instrument') {
    assert.throws(() => appendTrial(c.examples[0].site, r, c, reg))
    continue
  }
  for (const template of c.examples) {
    const next = appendTrial(template.site, r, c, reg)
    const after = checkedTrial(template.site, { steps: trialRecipe(next), approved: true, site: next }, c, reg)
    assert.deepEqual(after.content, template.site.content)
    assert(!('trialSteps' in after))
    count++
  }
}
const base = c.examples[0].site
const combination = restage(
  base,
  ['calendar', 'search', 'playlist'].map((k) => c.instruments.find((t) => t.id === k)),
  c,
  reg,
)
configurePin(
  combination,
  c.instruments.find((t) => t.id === 'calendar'),
  { weekStart: 'sunday' },
)
combination.content.name = 'Essai isolé'
const command = { approved: true, site: combination, steps: trialRecipe(combination) }
const after = checkedTrial(base, command, c, reg)
assert.equal(after.library.instruments.find((p) => p.id === 'calendar').settings.weekStart, 'sunday')
assert.equal(after.content.name, 'Essai isolé')
assert.equal(JSON.stringify(c), pristine)
assert.throws(() => checkedTrial(base, { ...command, approved: false }, c, reg))
assert.throws(() => checkedTrial(base, { ...command, steps: command.steps.slice(1) }, c, reg))
assert.throws(() =>
  checkedTrial(base, { ...command, steps: [{ ...command.steps[0], version: '0.0.0' }] }, c, reg),
)
assert.throws(() =>
  checkedTrial(base, { ...command, steps: [{ ...command.steps[0], settings: { unknown: 'refus' } }] }, c, reg),
)
console.log(
  `${resources.length} contrats, ${count} applications isolées sur les ${c.examples.length} démonstrateurs. Combinaison, intégrité des sources, refus sans validation, pins et paramètres vérifiés.`,
)
