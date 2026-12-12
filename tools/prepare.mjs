// Préparation contrôlée : quatre modules publics figés et uniquement les fabriques du fichier fourni.
// Rien n'est téléchargé par ce script. Les fichiers sources restent hors du répertoire servi.
import { readFileSync as read, writeFileSync as put, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import vm from 'node:vm'
import ts from 'typescript'
import { build } from 'esbuild'
const check = (file, sha) => {
  const body = read(file)
  if (createHash('sha256').update(body).digest('hex') !== sha) throw Error('Empreinte inattendue : ' + file)
  return body.toString('utf8')
}
const sha = 'cec3eaf9c6907a84ecb5523b0749c47d54818703dda2717f010148714bac1b35'
const input = check(process.argv[2] || '/tmp/1797060942974_77yrvn.html', sha)
const assets = process.argv[3] || '/tmp/studio-public/assets/'
const slice = (s, a, b) => {
  const i = s.indexOf(a),
    j = s.indexOf(b, i + 1)
  if (i < 0 || j < 0) throw Error(a + ' / ' + b)
  return s.slice(i, j)
}
const core = slice(input, 'AIME.CORE.schemas=', 'function applyTokens')
const factories = slice(input, 'const CONFIG_META=', '/* ============ REGISTRE DE PROJETS')
const suite = slice(input, 'const HEALTH_TESTS=', 'function healthPageHTML')
const slugs = slice(input, 'const slugMap=', 'const targetId=')
// Seulement la portion de données inspectée et verrouillée par SHA-256. Pas de script de page, de DOM ni de stockage.
const result = vm.runInNewContext(
  `const AIME={CORE:{},ConfigRegistry:{}};${core}\n${factories}\n${suite}\n${slugs}\nJSON.stringify({schemas:AIME.CORE.schemas,tests:HEALTH_TESTS,slugMap,models:Object.fromEntries(Object.entries(AIME.ConfigRegistry.factories).map(([id,f])=>[id,f()]))})`,
  Object.create(null),
  { timeout: 600, contextCodeGeneration: { strings: false, wasm: false } },
)
const { schemas, tests, slugMap, models } = JSON.parse(result)
for (const [key, model] of Object.entries(models)) {
  for (const nav of model.config.nav)
    for (const c of nav.children || []) c.ref = slugMap[c.id.split(':')[1]] || ''
  if (key === 'starter') {
    model.config.hero.frames = []
    model.config.hero.kickerA = ''
    model.config.hero.kickerB = ''
    model.config.hero.titleLines = ''
    model.config.site.tagline = ''
    model.config.territory.country = ''
  }
  for (const list of Object.values(model.collections))
    for (const entry of list) {
      delete entry.contact
      delete entry.links
    }
  delete model.config.site.accentColor
  delete model.config.site.accentDark
}
if (tests.length !== 14 || Object.keys(schemas).length !== 11 || Object.keys(models).length !== 5)
  throw Error('Contrat source incohérent')
put(
  'lib/factories.js',
  `// Données des fabriques Arena, extraction ${sha}. Serveur uniquement.\nexport const sourceHash=${JSON.stringify(sha)};\nexport const schemas=${JSON.stringify(schemas, null, 2)};\nexport const scenarios=${JSON.stringify(
    tests.map(({ id, label }) => ({ id, label })),
    null,
    2,
  )};\nexport const assemblies=${JSON.stringify(models, null, 2)};\n`,
)
const r = check(
  assets + 'composer-CXUEf6Fb.js',
  'ea2b88309bef51bfc9dc1fa6f5133a8f137ad676a2c26b40d2c18d7bc92f2442',
)
const seed = check(
  assets + 'seed-ohCMjJRq.js',
  '71648d843c1933e90082110f4a4ab9c25407c22ae82d4dac51de5ee357e54ee3',
)
const colors = check(
  assets + 'color-D_pXYi6S.js',
  '41582f2bbe87df100114f14dde0b2a7009af1c3e4b0e7018cddfb603432f2794',
)
const offers = check(
  assets + 'offers-H2mFQOKy.js',
  '327c74404391974ee9acc2e5e3401acea792021f2b4f3aa02eb2001677527c54',
)
const onlyModules = Array.from(
  offers.matchAll(/\{id:`([^`]+)`,index:[\s\S]*?modules:(\[[^\]]*\])/g),
  (m) => `{id:'${m[1]}',modules:${m[2]}}`,
)
if (onlyModules.length !== 4) throw Error('Modules des offres')
const modules = {
  colors: `const e=v=>v;${colors.slice(colors.indexOf('var t=e('))}`,
  seed: `import{g as t,h as n,p as r,u as i}from 'colors'; var ${slice(seed, 'o=e=>({t:`literal`', 'function C()')}${slice(seed, 'function w(e,t=x())', 'function T()')} export {S,w};`,
  offers: `var e=[${onlyModules.join(',')}],t=e.map(o=>o.id);${slice(offers, 'function n(t)', 'function a(e,t)').replace(/ph[ée]nix\|?/gi, '')} export {r as d,i as f}`,
}
const file = ts.createSourceFile('composer.js', r, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
const wanted = new Set([
  'editSite',
  'undoSite',
  'redoSite',
  'undo',
  'redo',
  'selectSection',
  'selectElements',
  'setPreviewing',
  'setBreakpoint',
  'setNav',
  'setInspector',
  'setWorkMode',
  'setEditorTheme',
  'setLeftPanel',
  'setRightTab',
  'setInstrument',
  'adopt',
  'renameProject',
  'duplicateProject',
  'archiveProject',
  'setProjectFields',
  'setZoom',
])
const props = []
function walk(n) {
  if (ts.isObjectLiteralExpression(n) && n.properties.some((p) => p.name?.getText(file) === 'editSite'))
    for (const p of n.properties)
      if (wanted.has(p.name?.getText(file)))
        props.push(p.getText(file).replace(/(\w)\.site\?\?\([^;]*?\}\)\)/g, '$1.site'))
      else {
      }
  else ts.forEachChild(n, walk)
}
walk(file)
if (props.length !== wanted.size) throw Error('Contrat du store public modifié : ' + props.length)
modules.native = `import * as g from 'react';import{f as r,g as i}from 'colors';import{S as c,w as o}from 'seed';import{d,f}from 'offers';var ${slice(r, '_={value:null', 'function _e(')}var ${slice(r, 'be=[{id:`desktop`', 'var Ae=')}
${slice(r, 'function Ot(e,t)', 'function kt(')}${slice(r, 'function Mt(e,t,n)', 'var Nt=')}
function createNativeStore(){return ge()((e,t)=>({projects:[],activeId:'',selectedIds:[],selectedSectionId:null,editorTheme:'dark',workMode:'both',previewing:false,navOpen:true,inspectorOpen:true,breakpoint:'desktop',instrument:'studio',past:[],future:[],sitePast:[],siteFuture:[],trail:[],futureTrail:[],zoom:1,${props.join(',')}}))}
${slice(r, 'var zt=', 'export{Le as A')}
export {createNativeStore,be as breakpoints,c as officialSnapshot,ne as resolveTokens,ae as activeTheme,qt as compose,$ as creativeLevel,j as makeSection,M as makePage}`
const out = await build({
  entryPoints: ['native'],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  external: ['react'],
  write: false,
  plugins: [
    {
      name: 'public-module-contract',
      setup(b) {
        b.onResolve({ filter: /^(native|seed|colors|offers)$/ }, (a) => ({ path: a.path, namespace: 'studio' }))
        b.onLoad({ filter: /.*/, namespace: 'studio' }, (a) => ({ contents: modules[a.path] }))
      },
    },
  ],
})
const code = out.outputFiles[0].text
if (/ph[ée]nix|candidature|localStorage|_serverFn|aime-atelier/i.test(code))
  throw Error('Périmètre public dépassé')
put(
  'lib/native.js',
  '// Extraits compilés publics du Studio. Généré par tools/prepare.mjs ; ne pas éditer.\n' + code,
)
mkdirSync('public/photos', { recursive: true })
console.log('Fabriques, schémas et contrat Studio extraits.')
