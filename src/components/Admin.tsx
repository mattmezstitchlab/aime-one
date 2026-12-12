import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  CircleX,
  ClipboardList,
  Download,
  ExternalLink,
  FlaskConical,
  FolderOpen,
  Play,
  LoaderCircle,
  Palette,
  ChevronDown,
  FileCode2,
} from 'lucide-react'
import {
  type Panel,
  type StudioContext,
  api,
  autonomous,
  fmt,
  origin,
  notifyError,
  download,
  official,
  tokens,
} from '../studio'
import { entries } from '../../lib/model.js'
import { checks, run, type Result } from './health'
import { Tool, Spinner } from './Common'
interface Log {
  id: string
  build: string
  at: string
  results: Result[]
}
const status = (r?: Result) =>
  !r ? 'Non testé' : r.status === 'ok' ? 'Vérifié' : r.status === 'offline' ? 'Non connecté' : 'Échec'
export function SystemHealth({ ctx, registry = false }: { ctx: StudioContext; registry?: boolean }) {
  const [loading, setLoading] = useState(true),
    [running, setRunning] = useState(false),
    [active, setActive] = useState(''),
    [err, setErr] = useState('')
  const [log, setLog] = useState<Log[]>([]),
    [recent, setRecent] = useState<Result[] | null>(null)
  const handlers = checks(ctx.catalog)
  const measured = recent || log[0]?.results || []
  const load = useCallback(async () => {
    setErr('')
    try {
      setLog(await api('/api/health'))
    } catch (e) {
      setErr(notifyError(e))
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])
  async function test() {
    if (running) return
    setRunning(true)
    setRecent([])
    setErr('')
    try {
      const results = await run(ctx.catalog, (rs, i) => {
        setActive(i)
        setRecent(rs)
      })
      await api('/api/health', 'POST', { kind: 'suite', results })
      await load()
      setRecent(null)
    } catch (e) {
      setErr('Série non enregistrée. ' + notifyError(e))
    } finally {
      setRunning(false)
      setActive('')
    }
  }
  if (registry)
    return (
      <>
        <div className="cap">System Health · Recette</div>
        <h2>Registre de non-régression</h2>
        <p className="muted">
          Les 60 dernières séries de ce navigateur. Les écarts comparent chaque scénario à la série précédente,
          jamais à un score.
        </p>
        {loading ? (
          <Spinner />
        ) : !log.length ? (
          <div className="empty">Aucune exécution enregistrée.</div>
        ) : (
          log.map((row, n) => (
            <details className="run-row" key={row.id}>
              <summary>
                {fmt(row.at)} <small>{row.build}</small>
                <ChevronDown size={15} />
              </summary>
              {row.results.map((m) => {
                const prev = log[n + 1]?.results.find((i) => i.id === m.id)
                return (
                  <div className="reg-result" key={m.id}>
                    <span>{ctx.catalog.scenarios.find((x) => x.id === m.id)?.label}</span>
                    <span className={m.status}>
                      {prev && prev.status !== m.status ? status(prev) + ' → ' : ''}
                      {status(m)}
                    </span>
                    <small>{m.ms} ms</small>
                    <p>{m.detail}</p>
                  </div>
                )
              })}
              <button
                className="secondary"
                onClick={() => download('aime-registre-' + row.id + '.json', JSON.stringify(row, null, 2))}
              >
                <Download size={14} />
                Rapport JSON
              </button>
            </details>
          ))
        )}
        {err && <p className="danger-text">{err}</p>}
      </>
    )
  return (
    <>
      <div className="cap">AIME Admin · Recette isolée</div>
      <div className="flex items-center gap-4 flex-wrap justify-between">
        <h2>System Health</h2>
        <button className="primary" disabled={loading || running} onClick={() => void test()}>
          {running ? <LoaderCircle className="spin" size={15} /> : <Play size={14} />}{' '}
          {running ? 'En cours…' : `Lancer les ${ctx.catalog.scenarios.length} scénarios`}
        </button>
      </div>
      <p className="muted">
        Contrôles comportementaux sur copies temporaires. Le code détecté n’est pas une preuve de bon
        fonctionnement. Aucun accès aux services de production.
      </p>
      <p className="muted">
        <strong>14 scénarios Arena et {ctx.catalog.scenarios.length - 14} contrôles AIME ONE.</strong> Le cas
        Mariage utilise la configuration native, sans l’archive UNION.{' '}
        <button className="underline" onClick={() => ctx.setPanel('docs')}>
          Détails
        </button>
      </p>
      <div className="flex flex-wrap gap-3 justify-between items-center mt-5">
        <span className="muted">
          {log.length
            ? 'Dernière série enregistrée · ' + fmt(log[0].at)
            : 'Aucune série enregistrée dans cet espace.'}
        </span>
        <button className="secondary" disabled={running} onClick={() => ctx.setPanel('registry')}>
          <ClipboardList size={15} />
          Registre
        </button>
      </div>
      {err && (
        <p role="alert" className="danger-text">
          {err}{' '}
          <button className="underline" onClick={() => void load()}>
            Recharger
          </button>
        </p>
      )}
      {loading ? (
        <Spinner />
      ) : (
        <div className="health-table">
          <div className="health-line health-labels">
            <span>Scénario</span>
            <span>Code</span>
            <span>Recette</span>
            <span>Production</span>
          </div>
          {ctx.catalog.scenarios.map(({ id, label }, n) => {
            const r = measured.find((y) => y.id === id)
            const Icon = r?.status === 'ok' ? CheckCircle2 : r?.status === 'error' ? CircleX : Circle
            return (
              <details key={id} className="check-row">
                <summary className="health-line">
                  <span>
                    <small>{String(n + 1).padStart(2, '0')}</small>
                    {label}
                  </span>
                  <span>{typeof handlers[id] === 'function' ? 'Présent' : 'Absent'}</span>
                  <span className={r?.status || ''}>
                    {active === id ? <LoaderCircle size={14} className="spin" /> : <Icon size={14} />}
                    {active === id ? 'En cours' : status(r)}
                  </span>
                  <span>Non vérifiée</span>
                </summary>
                <p>{r ? r.detail + ` · ${r.ms} ms` : `Contrôle ${id} · pas de mesure pour cette série.`}</p>
              </details>
            )
          })}
        </div>
      )}
      <p className="muted mt-5">
        Les mesures sont déclarées par le navigateur et horodatées sur le serveur de recette. Ce registre n’est
        ni une certification ni une supervision de production.
      </p>
    </>
  )
}
export function Admin({ ctx }: { ctx: StudioContext }) {
  const nav = (id: Panel, label: string, I: typeof Activity) => (
    <button className={'menu-line ' + (ctx.panel === id ? 'chosen' : '')} onClick={() => ctx.setPanel(id)}>
      <I size={16} />
      <span>{label}</span>
    </button>
  )
  return (
    <Tool
      title="AIME Admin"
      ctx={ctx}
      actions={
        <a className="secondary" href={origin + '/admin'} target="_blank" rel="noreferrer">
          <span className="hide-xs">Admin d’origine</span>
          <ExternalLink size={15} />
        </a>
      }
    >
      <div className="library-layout">
        <nav className="library-nav nice-scroll">
          {nav('health', 'System Health', Activity)}
          {nav('registry', 'Non-régression', ClipboardList)}
          {nav('projects', 'Instances', FolderOpen)}
          {nav('lab', 'Laboratoire', FlaskConical)}
          {nav('system', 'Design System', Palette)}
          {nav('docs', 'Sources et tests', BookOpen)}
        </nav>
        <div className="tool-page admin-page">
          {ctx.panel === 'health' || ctx.panel === 'registry' ? (
            <SystemHealth ctx={ctx} registry={ctx.panel === 'registry'} />
          ) : ctx.panel === 'lab' ? (
            <>
              <div className="cap">Laboratoire · Import analysé</div>
              <h2>AIME ONE</h2>
              <p className="muted">
                Le modèle maître reste neutre. Chaque fabrique fournit ses propres pages, ses sections et ses
                collections au même Studio.
              </p>
              <div className="lab-models">
                {ctx.catalog.models.map((m) => (
                  <button className="lab-row" key={m.id} onClick={() => void ctx.switchProject(m.id)}>
                    <span>
                      {m.name}
                      <small>{m.subtitle}</small>
                    </span>
                    <span>{m.site.pages.length} pages</span>
                    <span>{entries(m.site).length} fiches</span>
                    <span>{m.site.routes.length} parcours</span>
                  </button>
                ))}
              </div>
              <h3>Provenance</h3>
              <p className="muted">
                1797060942974_77yrvn.html · Arena v16
                <br />
                <code>SHA-256 {ctx.catalog.sourceHash}</code>
              </p>
              <p className="muted">
                Les données des cinq fabriques sont extraites hors ligne. La page Arena et son éditeur ne sont
                pas exécutés dans le Studio. La carte passe de deux à quatre fonds.
              </p>
              <button className="secondary mt-5" onClick={() => ctx.setPanel('docs')}>
                Consulter le dossier
              </button>
            </>
          ) : ctx.panel === 'system' ? (
            <>
              <div className="cap">Variables en lecture · client public</div>
              <h2>Design System</h2>
              <p className="muted">
                Instantané officiel livré par le client public du Studio, thème {official.activeThemeId}. La
                version scellée dans l’Admin privé n’est pas accessible.
              </p>
              <div className="swatches">
                {Array.from(tokens as Map<string, any>)
                  .filter(([k]) =>
                    [
                      'color.bg',
                      'color.bg.subtle',
                      'color.fg',
                      'color.fg.muted',
                      'color.accent',
                      'color.border',
                    ].includes(k),
                  )
                  .map(([key, t]) => (
                    <div key={key}>
                      <i style={{ background: String(t.value) }} />
                      <b>{key}</b>
                      <code>{t.display}</code>
                    </div>
                  ))}
              </div>
              <h3>Typographie</h3>
              <div className="type-sample">
                Une source.
                <br />
                Une infinité de possibilités.
              </div>
              <p>
                {String(tokens.get('font.family.sans')?.display)} · grille de{' '}
                {String(tokens.get('space.base')?.display)} px · largeur de contenu{' '}
                {official.layout.contentWidth} px
              </p>
              <h3>Composants liés</h3>
              <div className="chips">
                {official.components.map((c: Item) => (
                  <span key={c.id}>{c.name}</span>
                ))}
              </div>
            </>
          ) : (
            <Documents ctx={ctx} />
          )}
        </div>
      </div>
    </Tool>
  )
}
type Item = Record<string, any>
function Documents({ ctx }: { ctx: StudioContext }) {
  const [sourceAvailable, showSource] = useState(false)
  useEffect(() => {
    let active = true
    void fetch('/kit/aime-studio.zip', { method: 'HEAD' })
      .then((r) => {
        if (active) showSource(r.ok && !r.headers.get('content-type')?.includes('text/html'))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])
  return (
    <div className="documents">
      <div className="cap">Première livraison indépendante · AIME ONE</div>
      <h2>Sources et tests</h2>
      <p className="muted">
        L’édition de démonstration prolonge le Studio existant. Le registre associe des configurations
        déclaratives au même moteur et ne charge aucun programme tiers.
      </p>
      <div className="flex flex-wrap gap-3 my-6">
        {sourceAvailable && (
          <a className="primary" href="/kit/aime-studio.zip" download>
            <Download size={16} />
            Code et documentation · ZIP
          </a>
        )}
        <a className="secondary" href="/kit/recette.txt" target="_blank" rel="noreferrer">
          Rapport de recette <ArrowUpRight size={15} />
        </a>
        <a className="secondary" href="/kit/release.txt" target="_blank" rel="noreferrer">
          GitHub et Cloudflare <ArrowUpRight size={15} />
        </a>
        <a className="secondary" href="/kit/tests.txt" target="_blank" rel="noreferrer">
          <FileCode2 size={16} />
          Journal des tests
        </a>
        <a className="secondary" href="/kit/universes.txt" target="_blank" rel="noreferrer">
          Contrats des univers
        </a>
        <a className="secondary" href="/kit/union.txt" target="_blank" rel="noreferrer">
          Contrat UNION
        </a>
        <a className="secondary" href="/kit/licenses.txt" target="_blank" rel="noreferrer">
          Mentions tierces
        </a>
      </div>
      <h3>Services non connectés</h3>
      <p>
        L’archive UNION et son dossier aime-one/ ne sont pas présents. Son manifeste, ses quinze instruments et
        son interface spécialisée n’ont pas été intégrés ni vérifiés. La démonstration Mariage native ne les
        remplace pas.
      </p>
      <p>
        Le dépôt source, les fonctions serveur, le schéma de stockage d’origine, les comptes, les permissions de
        l’Admin, les instances privées et le déploiement d’origine. Aucun identifiant de production n’a été
        utilisé.
      </p>
      <h3>Persistance et confidentialité</h3>
      {autonomous ? (
        <p>
          Les projets, les réglages et le registre de tests restent dans le stockage local du navigateur. Il n’y
          a ni publication publique ni partage distant. N’utilisez pas de données sensibles.
        </p>
      ) : (
        <p>
          Le coffre privé de démonstration est distinct des anciennes tables. Les projets et les réglages sont
          chiffrés côté serveur et liés au cookie HttpOnly de cet espace. Les invitations sont révocables et à
          usage unique. Le catalogue public est contrôlé par empreinte. Les droits de la table d’amorçage
          restent trop larges. Aucun compte commercial, aucun paiement ni aucune protection de licence ne sont
          activés. N’utilisez pas de données sensibles.
        </p>
      )}
      <h3>Lecteur hors ligne</h3>
      <p>
        Ouvrez le fichier HTML dans un autre navigateur, réseau coupé. Les cartes conservent la géométrie et les
        listes. Les fonds OSM, Esri et CARTO nécessitent un réseau. L’édition et l’historique peuvent utiliser
        le mode autonome ; le partage public exige le serveur.
      </p>
      <button className="secondary mt-5" onClick={() => ctx.setPanel('health')}>
        <Activity size={15} />
        Ouvrir System Health
      </button>
      <h3>Site d’origine</h3>
      <div className="flex flex-wrap gap-2">
        <a href={origin} target="_blank" rel="noreferrer" className="secondary">
          Accueil et Composer <ExternalLink size={14} />
        </a>
        <a href={origin + '/studio'} target="_blank" rel="noreferrer" className="secondary">
          Studio <ExternalLink size={14} />
        </a>
        <a href={origin + '/projets'} target="_blank" rel="noreferrer" className="secondary">
          Projets publics <ExternalLink size={14} />
        </a>
      </div>
    </div>
  )
}
