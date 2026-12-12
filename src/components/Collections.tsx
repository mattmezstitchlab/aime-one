import { useState } from 'react'
import {
  Archive,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Search,
  Layers,
  Pin,
  Users,
  Building,
  MapPin,
  Package,
  HandHeart,
  Image,
  Wrench,
  Plus,
  Trash2,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import { title, description, text, links, mediaUrl, local, cleanSite } from '../../lib/model.js'
import { type StudioContext, type Item, type Lang, uid, notifyError } from '../studio'
import { Tool, Field, CheckField, LangSwitch, Modal } from './Common'
const glyphs: Record<string, LucideIcon> = {
  people: Users,
  organizations: Building,
  places: MapPin,
  events: CalendarDays,
  services: Wrench,
  products: Package,
  projects: Layers,
  needs: HandHeart,
  resources: Pin,
  media: Image,
  documents: FileText,
}
const labels: Record<string, string> = {
  name: 'Nom',
  title: 'Titre',
  date: 'Date',
  time: 'Heure',
  dur: 'Durée',
  start: 'Début',
  end: 'Fin',
  place: 'Lieu',
  desc: 'Description',
  bio: 'Biographie',
  contact: 'Contact interne',
  links: 'Liens internes',
  role: 'Rôle',
  category: 'Catégorie',
  status: 'Statut',
  cat: 'Discipline',
  pub: 'Public',
  season: 'Saison',
  img: 'Image · identifiant ou URL HTTPS',
  lat: 'Latitude',
  lng: 'Longitude',
  alt: 'Altitude',
  access: 'Accès',
  address: 'Adresse',
  hours: 'Horaires',
  type: 'Type',
  provider: 'Prestataire',
  price: 'Prix',
  producer: 'Producteur',
  lead: 'Responsable',
  urgency: 'Urgence',
  owner: 'Organisation',
  author: 'Auteur',
  available: 'Disponible',
  credit: 'Crédit',
  license: 'Licence',
  tags: 'Mots clés',
  url: 'Adresse HTTPS',
  version: 'Version',
}
const options: Record<string, Record<string, string>> = {
  season: { printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver' },
  cat: {
    culture: 'Culture',
    music: 'Musique',
    nature: 'Nature',
    workshops: 'Ateliers',
    family: 'Famille',
    creators: 'Créateurs',
    meetings: 'Rencontres',
  },
  pub: { all: 'Tous publics', adults: 'Adultes', family: 'Familles', twelve: 'Dès 12 ans' },
}
function ItemForm({
  ctx,
  kind,
  entry,
  close,
  add,
}: {
  ctx: StudioContext
  kind: string
  entry: Item
  close: () => void
  add: boolean
}) {
  const [row, setRow] = useState<Item>(() => structuredClone(entry))
  const [error, setError] = useState('')
  const [lang, setLang] = useState<Lang>(ctx.lang)
  const def = ctx.catalog.schemas[kind]
  function patch(k: string, v: any) {
    setRow((r) => ({ ...r, [k]: v }))
  }
  function save() {
    try {
      if (!text(row[def.titleKey]).trim()) throw Error('Saisissez au moins le libellé en français.')
      const tmp = structuredClone(ctx.site)
      const list = tmp.content[kind]
      if (add) list.push(row)
      else list[list.findIndex((x: Item) => x.id === entry.id)] = row
      const cleaned = cleanSite(tmp, ctx.catalog.schemas)
      ctx.edit((s) => (s.content[kind] = cleaned.content[kind]))
      close()
      ctx.notify('Fiche enregistrée dans le brouillon')
    } catch (e) {
      setError(notifyError(e))
    }
  }
  return (
    <Modal
      wide
      title={add ? 'Ajouter une fiche' : title(entry, ctx.lang)}
      kicker={def.label[0] + ' · Brouillon'}
      close={close}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="muted">Langue des textes</span>
        <LangSwitch lang={lang} onChange={setLang} />
      </div>
      <form
        className="record-form"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        {[...new Set([...def.fields, 'img'])].map((k) => {
          const label = labels[k] || k,
            raw = row[k]
          const ref = links[k as keyof typeof links]
          if (ref || options[k])
            return (
              <label className="field" key={k}>
                <span>{label}</span>
                <select value={raw || ''} onChange={(e) => patch(k, e.target.value)}>
                  <option value="">Non précisé</option>
                  {ref
                    ? ctx.site.content[ref].map((r: Item) => (
                        <option key={r.id} value={r.id}>
                          {title(r, lang)}
                          {r.archived ? ' · archivé' : r._private ? ' · privé' : ''}
                        </option>
                      ))
                    : Object.entries(options[k]).map(([value, l]) => (
                        <option key={value} value={value}>
                          {l}
                        </option>
                      ))}
                </select>
              </label>
            )
          if (k === 'available')
            return <CheckField label={label} key={k} checked={!!raw} set={(v) => patch(k, v)} />
          const multi = [
            'name',
            'title',
            'desc',
            'bio',
            'address',
            'hours',
            'role',
            'access',
            'price',
            'dur',
            'type',
          ].includes(k)
          const date = k === 'date'
          const array = k === 'tags' || k === 'links'
          return (
            <div className={['desc', 'bio', def.titleKey, 'img'].includes(k) ? 'wide-field' : ''} key={k}>
              <Field
                label={label + (k === def.titleKey ? ' *' : '')}
                value={array ? raw?.join(', ') || '' : text(raw, multi ? lang : 'fr')}
                type={date ? 'date' : 'text'}
                rows={k === 'desc' || k === 'bio' ? 3 : 0}
                set={(v) =>
                  patch(k, array ? v.split(',').map((t) => t.trim()) : multi ? local(raw, lang, v) : v)
                }
              />
            </div>
          )
        })}
        <CheckField label="Fiche privée" checked={!!row._private} set={(v) => patch('_private', v)} />
        <CheckField label="Archivée" checked={!!row.archived} set={(v) => patch('archived', v)} />
        {error && (
          <p className="danger-text wide-field" role="alert">
            {error}
          </p>
        )}
        <div className="wide-field flex justify-end gap-2">
          <button type="button" className="secondary" onClick={close}>
            Annuler
          </button>
          <button className="primary">
            <Check size={16} />
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  )
}
export function Collections({ ctx }: { ctx: StudioContext }) {
  const [kind, setKind] = useState('events')
  const [q, setQ] = useState('')
  const [archive, toggle] = useState(false)
  const [form, setForm] = useState<{ entry: Item; add: boolean } | null>(null)
  const [remove, setRemove] = useState<Item | null>(null)
  const data = ctx.site.content,
    defs = ctx.catalog.schemas
  const list = data[kind].filter(
    (r: Item) =>
      !!r.archived === archive &&
      (title(r, ctx.lang) + ' ' + description(r, ctx.lang)).toLowerCase().includes(q.toLowerCase()),
  )
  function change(id: string, key: string) {
    ctx.edit((s) => {
      const o = s.content[kind].find((r: Item) => r.id === id)
      o[key] = !o[key]
    })
  }
  return (
    <Tool
      title="Collections"
      ctx={ctx}
      actions={
        <>
          <LangSwitch lang={ctx.lang} onChange={ctx.setLang} />
          <button
            className="primary"
            aria-label="Ajouter une fiche"
            onClick={() => setForm({ entry: { id: uid() }, add: true })}
          >
            <Plus size={16} />
            <span className="hide-xs">Ajouter une fiche</span>
          </button>
        </>
      }
    >
      <div className="library-layout">
        <nav className="library-nav nice-scroll" aria-label="Collections universelles">
          {Object.entries(defs).map(([key, d]) => {
            const Icon = glyphs[key] || Layers
            return (
              <button
                key={key}
                className={'menu-line ' + (kind === key ? 'chosen' : '')}
                onClick={() => {
                  setKind(key)
                  setQ('')
                  toggle(false)
                }}
              >
                <Icon size={16} />
                <span>{text(d.label, ctx.lang)}</span>
                <small>{data[key].filter((i: Item) => !i.archived).length}</small>
              </button>
            )
          })}
        </nav>
        <div className="tool-page list-page">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div>
              <div className="cap mb-2">{ctx.site.content.name} · Brouillon</div>
              <h2>{text(defs[kind].label, ctx.lang)}</h2>
            </div>
            <div className="switch">
              <button aria-pressed={!archive} onClick={() => toggle(false)}>
                Actives
              </button>
              <button aria-pressed={archive} onClick={() => toggle(true)}>
                Archives
              </button>
            </div>
          </div>
          <label className="filter-bar">
            <Search size={17} />
            <input
              aria-label="Rechercher dans la collection"
              type="search"
              value={q}
              placeholder="Rechercher une fiche…"
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          {!list.length && (
            <div className="empty">
              {q ? 'Aucun résultat.' : archive ? 'Aucune archive.' : 'La collection est vide.'}
            </div>
          )}
          {list.map((r: Item) => {
            const Icon = glyphs[kind]
            return (
              <article key={r.id} className="record-row">
                <button className="record-open" onClick={() => setForm({ entry: r, add: false })}>
                  {r.img ? (
                    <img src={mediaUrl(r.img)} alt="" />
                  ) : (
                    <i>
                      <Icon size={23} />
                    </i>
                  )}
                  <span>
                    <b>{title(r, ctx.lang)}</b>
                    <small>
                      {[
                        r.date,
                        r.time,
                        title(
                          data.places.find((p: Item) => p.id === r.place),
                          ctx.lang,
                        ),
                      ]
                        .filter(Boolean)
                        .join(' · ') ||
                        description(r, ctx.lang) ||
                        r.id}
                    </small>
                  </span>
                </button>
                <div className="flex shrink-0 items-center">
                  <button
                    className={'icon ' + (r._private ? 'private' : '')}
                    aria-label={r._private ? 'Rendre visible' : 'Rendre privé'}
                    title={r._private ? 'Privé · rendre visible' : 'Exclure des publications'}
                    onClick={() => change(r.id, '_private')}
                  >
                    {r._private ? <EyeOff /> : <Eye />}
                  </button>
                  {!archive && (
                    <button
                      aria-label="Dupliquer la fiche"
                      className="icon"
                      title="Dupliquer"
                      onClick={() =>
                        setForm({
                          entry: { ...r, id: uid(), [defs[kind].titleKey]: title(r) + ' (copie)' },
                          add: true,
                        })
                      }
                    >
                      <Copy />
                    </button>
                  )}
                  <button
                    aria-label={archive ? 'Restaurer' : 'Archiver'}
                    className="icon"
                    title={archive ? 'Restaurer' : 'Archiver'}
                    onClick={() => change(r.id, 'archived')}
                  >
                    {archive ? <Undo2 /> : <Archive />}
                  </button>
                  {archive ? (
                    <button className="icon" aria-label="Supprimer la fiche" onClick={() => setRemove(r)}>
                      <Trash2 />
                    </button>
                  ) : (
                    <button
                      className="icon"
                      aria-label="Modifier la fiche"
                      onClick={() => setForm({ entry: r, add: false })}
                    >
                      <ChevronRight />
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>
      {form && <ItemForm ctx={ctx} kind={kind} entry={form.entry} add={form.add} close={() => setForm(null)} />}
      {remove && (
        <Modal title="Supprimer définitivement la fiche ?" close={() => setRemove(null)}>
          <p>{title(remove)}</p>
          <button
            className="danger"
            onClick={() => {
              ctx.edit((s) => (s.content[kind] = s.content[kind].filter((r: Item) => r.id !== remove.id)))
              setRemove(null)
            }}
          >
            Supprimer du brouillon
          </button>
        </Modal>
      )}
    </Tool>
  )
}
