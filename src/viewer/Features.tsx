import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flower2,
  Leaf,
  Search,
  Snowflake,
  Sun,
  X,
} from 'lucide-react'
import { economic, itinerary, search, text, title, views } from '../../lib/model.js'
import { disabled, setting, viewInstruments } from '../../lib/instruments.js'
import type { Item, Lang, Site } from '../studio'
import { dateText, seasonName, seasons, translate, viewLabels } from './language'
export interface Reader {
  site: Site
  lang: Lang
  image: (id: string) => string
  open: (i: Item) => void
  go: (page: string) => void
  offline: boolean
}
export const placeOf = (s: Site, e: Item) => s.content.places.find((p: Item) => p.id === e.place)
export function Meta({ item: i, env }: { item: Item; env: Reader }) {
  return (
    <span className="v-meta">
      {[
        dateText(i.date, env.lang),
        i.time,
        title(placeOf(env.site, i), env.lang),
        text(i.address, env.lang),
        text(i.price, env.lang),
      ]
        .filter(Boolean)
        .join(' · ')}
    </span>
  )
}
export function List({ items, env, numbered = false }: { items: Item[]; env: Reader; numbered?: boolean }) {
  const t = translate(env.lang)
  return (
    <div className="v-list">
      {items.length ? (
        items.map((i, n) => (
          <button key={i.id + '-' + n} onClick={() => env.open(i)}>
            {numbered && <em>{String(n + 1).padStart(2, '0')}</em>}
            {i.img && <img src={env.image(i.img)} loading="lazy" alt="" />}
            <span>
              <b>{title(i, env.lang)}</b>
              <Meta item={i} env={env} />
            </span>
            <ArrowUpRight size={18} />
          </button>
        ))
      ) : (
        <p className="v-empty">{t('Aucun résultat.', 'Geen resultaten.', 'No results.')}</p>
      )}
    </div>
  )
}
export function Mosaic({ items, env }: { items: Item[]; env: Reader }) {
  if (items.length === 0) return <List env={env} items={items} />
  return (
    <div className={'v-mosaic ' + (items.length > 2 ? 'asym' : '')}>
      {items.map((i, n) => (
        <button key={i.id + '-' + n} onClick={() => env.open(i)}>
          {i.img && <img loading="lazy" alt="" src={env.image(i.img)} />}
          <span className="v-cardtext">
            <b>{title(i, env.lang)}</b>
            <Meta item={i} env={env} />
          </span>
          <ArrowUpRight />
        </button>
      ))}
    </div>
  )
}
export function SearchBox({ env, auto = false }: { env: Reader; auto?: boolean }) {
  const { site, lang } = env
  const [q, setQ] = useState('')
  const t = translate(lang)
  const matches = q.trim() ? search(site, q, lang) : []
  const examples = [
    t('Concert', 'Concert', 'Concert'),
    t('Famille', 'Gezin', 'Family'),
    t('Nature', 'Natuur', 'Nature'),
    t('Atelier', 'Atelier', 'Workshop'),
    t('Culture', 'Cultuur', 'Culture'),
  ].filter((k) => search(site, k, lang).length)
  return (
    <div className="v-search">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (matches.length === 1) env.open(matches[0].item)
        }}
      >
        <Search size={18} />
        <input
          autoFocus={auto}
          type="search"
          aria-label={t('Rechercher', 'Zoeken', 'Search')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t(
            'Un lieu, une activité, une envie…',
            'Een plek, een activiteit, een idee…',
            'A place, an event, an idea…',
          )}
        />
        <button
          type="submit"
          aria-label={t('Lancer la recherche', 'Zoeken', 'Search')}
          onClick={() => {
            if (!q && examples.length) setQ(examples[0])
          }}
        >
          <ArrowRight size={17} />
        </button>
      </form>
      <div className="v-chips">
        {examples.map((k) => (
          <button key={k} aria-pressed={k === q} onClick={() => setQ(k)}>
            {k}
          </button>
        ))}
        {q && (
          <button aria-label={t('Effacer', 'Wissen', 'Clear')} onClick={() => setQ('')}>
            <X size={14} />
          </button>
        )}
      </div>
      {q.trim() && (
        <div className="v-results" aria-live="polite">
          <List items={matches.map((x) => x.item)} env={env} />
        </div>
      )}
    </div>
  )
}
export function Dial({ env }: { env: Reader }) {
  const { site, lang, image } = env
  const ids = Object.keys(seasons),
    start = ids[Math.floor(((new Date().getMonth() + 10) % 12) / 3)]
  const [season, setSeason] = useState(
    site.content.events.some((i: Item) => i.season === start) ? start : ids[0],
  )
  const events = site.content.events.filter((i: Item) => i.season === season)
  const photo = site.hero.frames.find((f: Item) => f.season === season)?.id || events[0]?.img
  return (
    <div className="v-dial-layout">
      <div className="v-dial">
        {ids.map((k, index) => {
          const Glyph = [Flower2, Sun, Leaf, Snowflake][index]
          return (
            <button key={k} aria-pressed={k === season} onClick={() => setSeason(k)}>
              <Glyph size={20} />
              {seasonName(k, lang)}
            </button>
          )
        })}
        <span>{events.length}</span>
      </div>
      <div className="v-season-panel" aria-live="polite">
        <div className="v-banner">
          {photo && <img loading="lazy" alt="" src={image(photo)} />}
          <h3>{seasonName(season, lang)}</h3>
        </div>
        <List env={env} items={events} />
      </div>
    </div>
  )
}
export function Discovery({ env }: { env: Reader }) {
  const t = translate(env.lang)
  const [season, setSeason] = useState(''),
    [pub, setPub] = useState(''),
    [category, setCategory] = useState('')
  const [ready, setReady] = useState(false)
  const plan = itinerary(env.site, season, pub, category)
  return (
    <div>
      <div className="v-filters">
        <select
          aria-label={t('Saison', 'Seizoen', 'Season')}
          value={season}
          onChange={(e) => setSeason(e.target.value)}
        >
          <option value="">{t('Toutes les saisons', 'Alle seizoenen', 'All seasons')}</option>
          {Object.keys(seasons).map((k) => (
            <option key={k} value={k}>
              {seasonName(k, env.lang)}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Public', 'Publiek', 'Audience')}
          value={pub}
          onChange={(e) => setPub(e.target.value)}
        >
          <option value="">{t('Tous publics', 'Iedereen', 'Everyone')}</option>
          <option value="family">{t('Familles', 'Gezinnen', 'Families')}</option>
          <option value="adults">{t('Adultes', 'Volwassenen', 'Adults')}</option>
          <option value="twelve">12+</option>
        </select>
        <select
          aria-label={t('Envie', 'Voorkeur', 'Interest')}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">{t('Toutes les envies', 'Alles', 'All interests')}</option>
          <option value="nature">{t('Nature', 'Natuur', 'Nature')}</option>
          <option value="culture">{t('Culture', 'Cultuur', 'Culture')}</option>
          <option value="music">{t('Musique', 'Muziek', 'Music')}</option>
          <option value="atelier">{t('Ateliers', 'Workshops', 'Workshops')}</option>
        </select>
        <button className="v-btn dark" onClick={() => setReady(true)}>
          <Compass size={17} />
          {t('Composer mon parcours', 'Mijn route', 'Build my itinerary')}
        </button>
      </div>
      {ready && (
        <div aria-live="polite">
          <List env={env} numbered items={plan.map((i: Item) => i.item)} />
        </div>
      )}
    </div>
  )
}
export function Calendar({ events, env }: { events: Item[]; env: Reader }) {
  const sunday = setting(env.site, 'calendar', 'weekStart') === 'sunday'
  const today = setting(env.site, 'calendar', 'initialMonth') === 'today'
  const [date, setDate] = useState(
    (!today && events.find((e) => e.date)?.date?.slice(0, 7)) || new Date().toISOString().slice(0, 7),
  )
  const first = new Date(date + '-01T12:00:00')
  const offset = (first.getDay() + (sunday ? 0 : 6)) % 7
  const size = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const move = (d: number) => {
    first.setMonth(first.getMonth() + d)
    setDate(`${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}`)
  }
  const t = translate(env.lang)
  return (
    <>
      <div className="v-month">
        <button aria-label={t('Mois précédent', 'Vorige maand', 'Previous month')} onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <h3>{dateText(date + '-01', env.lang, { month: 'long', year: 'numeric' })}</h3>
        <button aria-label={t('Mois suivant', 'Volgende maand', 'Next month')} onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="v-calendar">
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i}>
            {dateText('2024-01-0' + (sunday ? ((i + 6) % 7) + 1 : i + 1), env.lang, { weekday: 'short' })}
          </b>
        ))}
        {Array.from({ length: size + offset }, (_, i) => {
          const n = i - offset + 1
          return (
            <div key={i}>
              {n > 0 ? (
                <>
                  <span>{n}</span>
                  {events
                    .filter((e) => e.date === date + '-' + String(n).padStart(2, '0'))
                    .map((e) => (
                      <button key={e.id} onClick={() => env.open(e)}>
                        {title(e, env.lang)}
                      </button>
                    ))}
                </>
              ) : null}
            </div>
          )
        })}
      </div>
      {events.some((e) => !e.date) && <List env={env} items={events.filter((e) => !e.date)} />}
    </>
  )
}
export function ProgramView({ env, view, events }: { env: Reader; view: string; events: Item[] }) {
  if (!events.length && view !== 'calendrier') return <List env={env} items={[]} />
  if (view === 'cartes') return <Mosaic env={env} items={events} />
  if (view === 'calendrier') return <Calendar events={events} env={env} />
  if (view === 'agenda')
    return (
      <>
        {Array.from(new Set(events.map((e) => e.date?.slice(0, 7) || ''))).map((m) => (
          <div className="v-month-group" key={m}>
            <h3>{m ? dateText(m + '-01', env.lang, { month: 'long', year: 'numeric' }) : '—'}</h3>
            <List env={env} items={events.filter((e) => (e.date?.slice(0, 7) || '') === m)} />
          </div>
        ))}
      </>
    )
  if (view === 'timeline')
    return (
      <div className="v-time">
        {events.map((i) => (
          <button key={i.id} onClick={() => env.open(i)}>
            <Meta item={i} env={env} />
            <b>{title(i, env.lang)}</b>
          </button>
        ))}
      </div>
    )
  return <List env={env} items={events} />
}
export function Program({ env }: { env: Reader }) {
  const [view, setView] = useState<string>(env.site.style.program || 'liste')
  const events = [...env.site.content.events].sort((a, b) => String(a.date || '').localeCompare(b.date || ''))
  return (
    <>
      <div className="v-chips program-tabs">
        {views
          .filter((k) => !disabled(env.site, viewInstruments[k as keyof typeof viewInstruments]))
          .map((k) => (
            <button key={k} aria-pressed={k === view} onClick={() => setView(k)}>
              {text(viewLabels[k], env.lang)}
            </button>
          ))}
      </div>
      <div data-view={view}>
        <ProgramView env={env} view={view} events={events} />
      </div>
    </>
  )
}
export function Simulator({ lang = 'fr' }: { lang?: Lang }) {
  const t = translate(lang)
  const [v, setV] = useState(25000),
    [spend, setSpend] = useState(35),
    [rate, setRate] = useState(8),
    [price, setPrice] = useState(65)
  const { day, nights, sleep, total } = economic(v, spend, rate, price)
  const euro = (n: number) =>
    new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
  const slider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    set: (n: number) => void,
    suffix = '',
  ) => (
    <label>
      <span>
        {label}
        <b>
          {value.toLocaleString(lang)}
          {suffix}
        </b>
      </span>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  )
  return (
    <div className="sim">
      <div>
        {slider(t('Visiteurs par an', 'Bezoekers per jaar', 'Visitors per year'), v, 1000, 150000, 1000, setV)}
        {slider(t('Panier moyen', 'Gemiddelde besteding', 'Average spend'), spend, 0, 200, 1, setSpend, ' €')}
        {slider(t('Conversion séjour', 'Verblijfspercentage', 'Stay rate'), rate, 0, 40, 1, setRate, ' %')}
        {slider(t('Prix par nuit', 'Prijs per nacht', 'Nightly rate'), price, 0, 300, 5, setPrice, ' €')}
      </div>
      <div className="sim-output" aria-live="polite">
        <span>{t('Retombées estimées par an', 'Raming per jaar', 'Estimated yearly impact')}</span>
        <strong>{euro(total)}</strong>
        <p>
          {t('Visites', 'Bezoeken', 'Visits')} · {euro(day)}
        </p>
        <div>
          <i style={{ width: (100 * day) / Math.max(1, total) + '%' }} />
        </div>
        <p>
          {nights.toLocaleString(lang)} {t('nuitées', 'overnachtingen', 'nights')} · {euro(sleep)}
        </p>
        <div>
          <i style={{ width: (100 * sleep) / Math.max(1, total) + '%' }} />
        </div>
      </div>
      <p>
        {t(
          'Simulation indicative, sans paiement. Visiteurs × panier + nuitées × prix. Hypothèse : 1,6 nuit par séjour.',
          'Simulatie zonder betaling. Bezoekers × uitgaven + nachten × prijs. Aanname: 1,6 nacht per verblijf.',
          'Illustrative only. Visitors × spend + nights × price. Assumes 1.6 nights per stay.',
        )}
      </p>
    </div>
  )
}
