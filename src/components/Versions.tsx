import { useState } from 'react'
import { Clock3, Copy, Link2, Plus, RotateCcw, ArrowUpRight, X } from 'lucide-react'
import { autonomous, fmt, notifyError, type StudioContext, type Item } from '../studio'
import { Modal, Tool, Field } from './Common'
export function Versions({ ctx }: { ctx: StudioContext }) {
  const [name, setName] = useState(''),
    [selected, setSelected] = useState<Item | null>(null),
    [link, setLink] = useState(''),
    [error, setError] = useState(''),
    [busy, start] = useState(false)
  async function action(a: string) {
    start(true)
    setError('')
    try {
      const result = await ctx.command({ action: a, name, version: selected?.id })
      setName('')
      setSelected(null)
      if (a === 'issue') {
        setLink(location.origin + '/#invitation=' + result.token)
        ctx.notify('Invitation créée pour 24 h.')
      } else {
        if (a === 'revoke') setLink('')
        ctx.notify(
          a === 'revert'
            ? 'Version restaurée dans le brouillon.'
            : a === 'checkpoint'
              ? 'Version enregistrée.'
              : 'Invitation révoquée.',
        )
      }
    } catch (e) {
      setError(notifyError(e))
    } finally {
      start(false)
    }
  }
  const invite = ctx.current.inviteUntil && ctx.current.inviteUntil > Date.now()
  return (
    <Tool ctx={ctx} title="Versions et partage">
      <div className="tool-page narrow">
        <div className="cap">{ctx.current.model ? 'Démonstration' : `Révision ${ctx.current.revision}`}</div>
        <h2>{ctx.site.content.name}</h2>
        <div className="one-secondary-row">
          <h3>Versions privées</h3>
        </div>
        <p className="muted">
          Conservez les 12 dernières versions nommées et publications. Restaurer une version ne modifie jamais
          la publication active.
        </p>
        <form
          className="one-version-entry"
          onSubmit={(e) => {
            e.preventDefault()
            void action('checkpoint')
          }}
        >
          <Field label="Nom de la version" placeholder="Avant révision…" value={name} set={setName} max={86} />
          <button className="primary" disabled={!name.trim() || busy}>
            <Plus size={16} />
            Enregistrer
          </button>
        </form>
        {ctx.current.versions?.length ? (
          ctx.current.versions.map((v) => (
            <div className="one-version" key={v.id}>
              <Clock3 size={17} />
              <span>
                {v.name}
                <small>{fmt(v.at)}</small>
              </span>
              <button className="secondary" disabled={busy} onClick={() => setSelected(v)}>
                <RotateCcw size={15} />
                Restaurer
              </button>
            </div>
          ))
        ) : (
          <p className="muted">Aucune version enregistrée pour le moment.</p>
        )}
        <h3>Invitation en lecture seule</h3>
        {autonomous ? (
          <p className="muted">
            Partage distant désactivé. Le mode autonome conserve les versions dans ce navigateur uniquement.
          </p>
        ) : (
          <>
            <p className="muted">
              Le lien donne accès à une copie filtrée du brouillon, une seule fois pendant 24 heures. Les fiches
              privées, archives, contacts et notes ne sont jamais inclus. Un nouveau lien remplace le précédent.
            </p>
            {link && (
              <div className="one-version-entry">
                <input
                  aria-label="Lien d’invitation"
                  readOnly
                  onFocus={(e) => e.target.select()}
                  value={link}
                />
                <button
                  className="secondary"
                  onClick={() =>
                    navigator.clipboard
                      .writeText(link)
                      .then(() => ctx.notify('Lien copié'))
                      .catch(() => setError('Sélectionnez le lien pour le copier manuellement.'))
                  }
                >
                  <Copy size={15} />
                  Copier
                </button>
              </div>
            )}
            {invite && (
              <p className="muted">Expiration : {fmt(new Date(ctx.current.inviteUntil!).toISOString())}</p>
            )}
            <div className="one-actions start">
              <button className="secondary" disabled={busy} onClick={() => void action('issue')}>
                <Link2 size={15} />
                {invite ? 'Remplacer le lien' : 'Générer une invitation'}
              </button>
              {invite && (
                <button className="danger" disabled={busy} onClick={() => void action('revoke')}>
                  <X size={15} />
                  Révoquer
                </button>
              )}
            </div>
          </>
        )}
        <h3>Publication</h3>
        <p className="muted">
          {ctx.current.published && !ctx.current.model
            ? 'Version accessible : v' + ctx.current.edition
            : 'Aucune version publique de ce projet.'}
        </p>
        <button className="secondary" onClick={() => ctx.setPanel('exports')}>
          Exports <ArrowUpRight size={15} />
        </button>
        {error && (
          <p className="danger-text" role="alert">
            {error}
          </p>
        )}
        {selected && (
          <Modal title="Restaurer cette version ?" close={() => setSelected(null)}>
            <p>
              Le brouillon actuel sera remplacé par « {selected.name} ». Une copie de sauvegarde sera conservée.
            </p>
            {error && <p className="danger-text">{error}</p>}
            <button className="primary" disabled={busy} onClick={() => void action('revert')}>
              Confirmer la restauration
            </button>
          </Modal>
        )}
      </div>
    </Tool>
  )
}
