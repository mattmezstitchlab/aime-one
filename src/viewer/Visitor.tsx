import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Accessibility,
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Map as MapIcon,
  MapPin,
  Menu,
  Pause,
  Play,
  Search,
  X,
} from 'lucide-react'
import { entries, langues, text, mediaUrl, title, description } from '../../lib/model.js'
import { setting, disabled } from '../../lib/instruments.js'
import type { Item, Lang, Site } from '../studio'
import { systemCss } from '../design'
import { labelTypes, translate } from './language'
import {
  Dial,
  Discovery,
  List,
  Meta,
  Mosaic,
  placeOf,
  Program,
  type Reader,
  SearchBox,
  Simulator,
} from './Features'
import { Geo } from './Geo'

function Logo({ site }: { site: Site }) {
  const c = site.content
  return (
    <span className="v-logo">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 60 44"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {c.logo === 'landscape' ? (
          <>
            <circle cx="36.5" cy="9" r="5.5" />
            <path d="M2 27.5C9.5 25 15.5 13 23 13c8.5 0 18 15 35 15M2 34c10.5-2.5 15.5-14.5 22-14.5 7 0 17.5 15 34 15M10 38c6.5-3.5 10.5-11.5 15-11.5 4 0 9 6.5 18 11.5" />
          </>
        ) : c.logo === 'culture' ? (
          <>
            <rect x="8" y="8" width="44" height="28" rx="4" />
            <path d="M8 20h44M22 8v28M38 8v28" />
          </>
        ) : c.logo === 'association' ? (
          <>
            <circle cx="22" cy="22" r="11" />
            <circle cx="38" cy="22" r="11" />
          </>
        ) : c.logo === 'pro' ? (
          <path d="M30 5 52 36 8 36ZM30 15 43 36 17 36Z" />
        ) : (
          <>
            <circle cx="30" cy="22" r="16" />
            <path d="M20 22H40M30 12V32" />
          </>
        )}
      </svg>
      <span>
        <b>{c.name}</b>
        {c.signature && <small>{c.signature}</small>}
      </span>
    </span>
  )
}
function Overlay({ children, close, label }: { children: ReactNode; close: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="v-dialog"
      aria-label={label}
      onCancel={(e) => {
        e.stopPropagation()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <button className="v-close" aria-label="Fermer / Close" onClick={close}>
          <X size={21} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Hero({ env, reduce, show }: { env: Reader; reduce: boolean; show: () => void }) {
  const { lang, site, image, go } = env
  const t = translate(lang)
  const h = site.hero
  const a = site.style
  const [frame, setFrame] = useState(0),
    [playing, play] = useState(false),
    [broken, fail] = useState(false),
    [paused, setPaused] = useState(false)
  const movie = useRef<HTMLVideoElement>(null)
  const length = h.frames.length
  const i = frame % Math.max(1, length)
  const f = h.frames[i]
  const video = h.mode === 'video' && h.videoUrl && !broken
  useEffect(() => setFrame(0), [h.frames[0]?.id])
  useEffect(() => {
    fail(false)
    play(false)
  }, [h.videoUrl, h.mode])
  useEffect(() => {
    if (reduce) {
      movie.current?.pause()
      return
    }
    if (video) void movie.current?.play().catch(() => play(false))
    if (!a.autoplay || length < 2 || paused || video) return
    const t = setInterval(() => setFrame((k) => (k + 1) % length), 7000)
    return () => clearInterval(t)
  }, [reduce, video, paused, a.autoplay, length])
  const set = (n: number) => {
    setFrame((n + length) % length)
    setPaused(true)
  }
  const has = (id: string) => site.pages.some((p: Item) => p.id === id)
  const route = (key: string, fallback: string) => {
    const to = h[key] || fallback
    if (has(to)) go(to)
    else show()
  }
  const kicker = [text(h.kickerA, lang), text(h.kickerB, lang)].filter(Boolean)
  return (
    <div
      data-block="hero"
      className={'v-hero ' + (a.center ? 'align-center' : '')}
      style={
        {
          '--height': a.height + 'cqw',
          '--scale': a.scale / 100,
          '--shade': a.shade / 100,
          '--focal': a.position + '%',
        } as CSSProperties
      }
    >
      <div className="v-bg">
        {f && <img key={f.id} src={image(f.id)} alt={f.caption} fetchPriority="high" />}
        {video && (
          <video
            loop
            muted
            playsInline
            ref={movie}
            poster={f ? image(f.id) : undefined}
            src={image(h.videoUrl)}
            onPause={() => play(false)}
            onPlay={() => play(true)}
            onError={() => fail(true)}
          />
        )}
      </div>
      <div className="v-intro">
        {kicker.length > 0 && (
          <div className="v-kicker">
            {site.territory.country && <MapPin size={14} strokeWidth={1.8} />}
            {kicker.join('   ·   ')}
          </div>
        )}
        <h1>{text(h.titleLines, lang) || site.content.name}</h1>
        {text(site.content.description, lang) && <p>{text(site.content.description, lang)}</p>}
        <div className="v-actions">
          {text(h.ctaPrimary, lang) && (
            <button className="v-btn white" onClick={() => route('primary', 'territoire')}>
              {text(h.ctaPrimary, lang)}
              <ArrowRight size={16} />
            </button>
          )}
          {text(h.ctaSecondary, lang) && (has(h.secondary) || has('carte')) && (
            <button className="v-btn glass" onClick={() => route('secondary', 'carte')}>
              <MapIcon size={16} />
              {text(h.ctaSecondary, lang)}
            </button>
          )}
        </div>
      </div>
      <div className="v-bottom">
        {site.sections.some((s: Item) => s.page === 'accueil') ? (
          <button className="v-scroll" onClick={show}>
            <ArrowDown size={17} /> {t('Défiler', 'Scrollen', 'Scroll')}
          </button>
        ) : (
          <span />
        )}
        {video ? (
          <button
            className="v-round"
            onClick={() => {
              if (playing) movie.current?.pause()
              else void movie.current?.play().catch(() => fail(true))
            }}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause /> : <Play />}
          </button>
        ) : (
          length > 1 && (
            <div className="v-carousel">
              {a.autoplay && !reduce && (
                <button className="v-round" aria-label="Pause / Play" onClick={() => setPaused((v) => !v)}>
                  {paused ? <Play /> : <Pause />}
                </button>
              )}
              <span aria-live="polite">{String(i + 1).padStart(2, '0')}</span>
              <div className="v-track">
                <i style={{ width: (100 * (i + 1)) / length + '%' }} />
              </div>
              <span>{String(length).padStart(2, '0')}</span>
              <button
                className="v-round"
                aria-label={t('Photo précédente', 'Vorige foto', 'Previous image')}
                onClick={() => set(i - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                className="v-round"
                aria-label={t('Photo suivante', 'Volgende foto', 'Next image')}
                onClick={() => set(i + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )
        )}
      </div>
      {broken && (
        <span className="v-broken">
          {t('Vidéo indisponible', 'Video niet beschikbaar', 'Video unavailable')}
        </span>
      )}
    </div>
  )
}
export function Block({ env, block: b }: { env: Reader; block: Item }) {
  const { site, lang } = env
  const c = site.content
  const t = translate(lang)
  const fallback: Record<string, string> = {
    intent: t('Que cherchez-vous aujourd’hui ?', 'Wat zoekt u vandaag?', 'What are you looking for today?'),
    dial: t('Au fil des saisons', 'Door de seizoenen', 'Through the seasons'),
    'territory-grid': t('Lieux emblématiques', 'Iconische locaties', 'Places to discover'),
    discovery: t('Composez votre parcours', 'Stel uw route samen', 'Plan your day'),
    'places-list': t('Tous les lieux', 'Alle locaties', 'All places'),
    'programme-preview': t('À l’affiche', 'Op het programma', 'What’s on'),
    gallery: t('En images', 'In beeld', 'Gallery'),
    simulator: t('Simulateur économique', 'Economische simulator', 'Economic simulator'),
    map: t('Sur la carte', 'Op de kaart', 'On the map'),
  }
  const head = text(b.heading, lang) || fallback[b.kind] || b.name
  return (
    <section className={'v-section v-block-' + b.kind + (b.compact ? ' compact' : '')} data-block={b.id}>
      <div className="v-container">
        <div className="v-heading">
          {b.kind === 'intent' && (
            <span className="v-eyebrow">
              {t('Recherche par intention', 'Zoek op interesse', 'Search by interest')}
            </span>
          )}
          <h2>{head}</h2>
          {text(b.body, lang) && <p>{text(b.body, lang)}</p>}
        </div>
        {b.kind === 'intent' ? (
          <SearchBox env={env} />
        ) : b.kind === 'dial' ? (
          <Dial env={env} />
        ) : b.kind === 'discovery' ? (
          <Discovery env={env} />
        ) : b.kind === 'territory-grid' ? (
          <Mosaic env={env} items={c.places.slice(0, b.limit)} />
        ) : b.kind === 'places-list' ? (
          <List env={env} items={c.places.slice(0, b.limit)} />
        ) : b.kind === 'programme-preview' ? (
          <Mosaic env={env} items={c.events.slice(0, b.limit)} />
        ) : b.kind === 'gallery' ? (
          <Mosaic
            env={env}
            items={entries(site)
              .filter((e) => e.item.img)
              .slice(0, b.limit)
              .map((i) => i.item)}
          />
        ) : b.kind === 'simulator' ? (
          <Simulator lang={lang} />
        ) : b.kind === 'map' ? (
          <Geo env={env} />
        ) : null}
      </div>
    </section>
  )
}
function Details({ env, entry }: { env: Reader; entry: Item }) {
  const { site, lang } = env
  const t = translate(lang)
  const p = placeOf(site, entry)
  const type = entries(site).find((e) => e.item.id === entry.id)?.type || ''
  const rel = site.content.events.filter((e: Item) => e.place === entry.id)
  const meta = [
    entry.dur,
    entry.hours,
    entry.access,
    entry.role,
    entry.type,
    entry.credit,
    entry.status,
    entry.license,
  ]
    .filter(Boolean)
    .map((s) => text(s, lang))
  return (
    <>
      <div className="v-eyebrow">{text(labelTypes[type], lang)}</div>
      <h2>{title(entry, lang)}</h2>
      <Meta env={env} item={entry} />
      {entry.img && <img className="v-detail-img" alt="" src={env.image(entry.img)} />}
      <p>{description(entry, lang)}</p>
      {!!meta.length && <p>{meta.join(' · ')}</p>}
      {p && (
        <button className="v-btn dark" onClick={() => env.open(p)}>
          <MapPin size={17} />
          {title(p, lang)}
        </button>
      )}
      {!!rel.length && (
        <>
          <h3>{t('À venir ici', 'Op deze locatie', 'At this location')}</h3>
          <List items={rel} env={env} />
        </>
      )}
    </>
  )
}
export function Visitor({
  site,
  lang: given,
  setLang: externalLang,
  page: requested,
  setPage: externalPage,
  initialPage = 'accueil',
  initialLang = setting(site, 'multilingual', 'language') || 'fr',
  media,
  offline = false,
  onSelect,
}: {
  site: Site
  lang?: Lang
  setLang?: (l: Lang) => void
  page?: string
  setPage?: (s: string) => void
  initialPage?: string
  initialLang?: Lang
  media?: Record<string, string>
  offline?: boolean
  onSelect?: (s: string) => void
}) {
  const [localLang, setLocalLang] = useState<Lang>(initialLang)
  const lang = given || localLang
  const setLang = externalLang || setLocalLang
  const [localPage, setLocalPage] = useState(initialPage)
  const key = requested || localPage
  const page = site.pages.find((p: Item) => p.id === key) || site.pages[0]
  const [menu, setMenu] = useState(''),
    [modal, setModal] = useState(''),
    [item, setItem] = useState<Item | null>(null),
    [prefs, setPrefs] = useState<Record<string, boolean>>({
      motion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      contrast: setting(site, 'accessibility', 'contrast') === 'enhanced',
      dark: site.style.tone === 'dark',
    })
  const [collection, setCollection] = useState('')
  const host = useRef<HTMLDivElement>(null),
    body = useRef<HTMLDivElement>(null)
  const t = translate(lang)
  const home = page.id === 'accueil',
    hero = home && site.hero.visible
  const go = (p: string) => {
    setModal('')
    setMenu('')
    setItem(null)
    setCollection('')
    if (externalPage) externalPage(p)
    else {
      setLocalPage(p)
      host.current?.scrollIntoView({ block: 'start' })
    }
  }
  const open = (i: Item) => {
    setMenu('')
    setModal('detail')
    setItem(i)
  }
  const env: Reader = {
    site,
    lang,
    open,
    go,
    image: (id: string) => (media ? media[id] || '' : mediaUrl(id)),
    offline,
  }
  const c = site.content
  const blocks = site.sections.filter((s: Item) => s.page === page.id)
  const show = () => {
    if (blocks.length)
      body.current?.scrollIntoView({ block: 'start', behavior: prefs.motion ? 'instant' : 'smooth' })
    else if (site.pages.length > 1) go(site.pages[1].id)
    else if (!disabled(site, 'search')) setModal('search')
  }
  const find = entries(site).find((e) => e.item.id === item?.id)?.item
  const nav = site.pages.filter((p: Item) => p.visible)
  const compact =
    nav.length > 5 ||
    nav.reduce((sum: number, p: Item) => sum + text(p.name, lang).length, 0) > 52 ||
    c.name.length > 27
  const mobileMenu = menu === 'mobile' || menu.startsWith('mobile:')
  useEffect(() => {
    if (!given) document.documentElement.lang = lang
  }, [lang, given])
  const access = {
    large: t('Agrandir le texte', 'Grotere tekst', 'Larger text'),
    contrast: t('Contraste renforcé', 'Hoog contrast', 'High contrast'),
    space: t('Espacement du texte', 'Tekstafstand', 'Text spacing'),
    underline: t('Souligner les liens', 'Links onderstrepen', 'Underline links'),
    motion: t('Réduire le mouvement', 'Minder beweging', 'Reduce motion'),
    dark: t('Thème sombre', 'Donker thema', 'Dark theme'),
  }
  return (
    <div
      ref={host}
      style={systemCss}
      lang={lang}
      className={
        'visitor ' +
        Object.keys(prefs)
          .filter((k) => prefs[k])
          .map((k) => 'pref-' + k)
          .join(' ')
      }
      data-visitor={c.name}
      data-current={page.id}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && menu) {
          e.preventDefault()
          setMenu('')
        }
      }}
      onClick={(e) => {
        const el = e.target as Element
        const block = el.closest('[data-block]')?.getAttribute('data-block')
        if (block && !el.closest('button,input,select,dialog,a')) onSelect?.(block)
        if (menu && !el.closest('.v-nav')) setMenu('')
      }}
    >
      <a className="v-skip" href="#aime-page">
        {t('Aller au contenu', 'Ga naar inhoud', 'Skip to content')}
      </a>
      {site.style.nav && (
        <header
          data-block="header"
          className={'v-nav ' + (hero ? 'on-photo' : '') + (compact ? ' long-menu' : '')}
        >
          <button onClick={() => go('accueil')} className="v-brand">
            <Logo site={site} />
          </button>
          <nav className={mobileMenu ? 'v-nav-links open' : 'v-nav-links'}>
            {nav.map((p: Item) => {
              const subKey = mobileMenu ? 'mobile:' + p.id : p.id
              return (
                <div className="v-navitem" key={p.id}>
                  <button
                    data-route={p.id}
                    aria-current={page.id === p.id ? 'page' : undefined}
                    onClick={() => go(p.id)}
                  >
                    {text(p.name, lang)}
                  </button>
                  {!!p.children?.length && (
                    <button
                      className="v-sub"
                      aria-expanded={menu === subKey}
                      onClick={() => setMenu(menu === subKey ? (mobileMenu ? 'mobile' : '') : subKey)}
                      aria-label={t('Sous-menu', 'Submenu', 'Submenu')}
                    >
                      <ChevronDown size={12} />
                    </button>
                  )}
                  {menu === subKey && (
                    <div className="v-drop">
                      {p.children.map((x: Item) => (
                        <button
                          key={x.id}
                          onClick={() => {
                            const r = entries(site).find((e) => e.item.id === x.ref)
                            if (r) open(r.item)
                          }}
                        >
                          {text(x.label, lang)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
          <div className="v-navtools">
            {!disabled(site, 'search') && (
              <button
                aria-label={t('Rechercher sur le site', 'Zoeken', 'Search website')}
                onClick={() => {
                  setMenu('')
                  setModal('search')
                }}
              >
                <Search />
              </button>
            )}
            {!disabled(site, 'multilingual') && (
              <label className="v-lang">
                {lang.toUpperCase()}
                <ChevronDown size={11} />
                <select
                  aria-label={t('Langue', 'Taal', 'Language')}
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Lang)}
                >
                  {langues.map((k) => (
                    <option key={k} value={k}>
                      {k.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              aria-label={t('Accessibilité', 'Toegankelijkheid', 'Accessibility')}
              onClick={() => {
                setMenu('')
                setModal('access')
              }}
            >
              <Accessibility />
            </button>
            <button
              className="v-mobile"
              aria-label="Menu"
              aria-expanded={mobileMenu}
              onClick={() => setMenu(mobileMenu ? '' : 'mobile')}
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>
          </div>
        </header>
      )}
      <div id="aime-page" tabIndex={-1} role="main">
        {hero && <Hero env={env} reduce={!!prefs.motion} show={show} />}
        <div ref={body} className="v-content">
          {!home && (
            <section data-block="page" className="v-page v-container">
              <span className="v-eyebrow">{c.name}</span>
              <h1>{text(page.name, lang)}</h1>
              {text(page.body, lang) && <p>{text(page.body, lang)}</p>}
              {page.id === 'programmation' ? (
                <Program env={env} />
              ) : page.id === 'carte' ? (
                <Geo env={env} />
              ) : page.id === 'territoire' ? (
                <Mosaic env={env} items={c.places} />
              ) : page.id === 'sejours' ? (
                <Mosaic
                  env={env}
                  items={[
                    ...c.places.filter((p: Item) => ['hebergement', 'equipement'].includes(p.category)),
                    ...c.services,
                    ...c.products,
                  ]}
                />
              ) : page.id.startsWith('collection:') ? (
                <Mosaic env={env} items={c[page.id.split(':')[1]] || []} />
              ) : null}
            </section>
          )}
          {home && text(page.body, lang) && (
            <div className="v-section v-container" data-block="page">
              {text(page.body, lang)}
            </div>
          )}
          {blocks.map((b: Item) => (
            <Block key={b.id} env={env} block={b} />
          ))}
        </div>
      </div>
      {site.style.footer && (
        <footer className="v-footer" data-block="footer">
          <div className="v-container">
            <button onClick={() => go('accueil')}>
              <Logo site={site} />
            </button>
            <div>
              {Object.keys(labelTypes)
                .filter((k) => c[k]?.length)
                .map((k) => (
                  <button
                    key={k}
                    onClick={() => {
                      setCollection(k)
                      setModal('collection')
                    }}
                  >
                    {text(labelTypes[k], lang)}
                  </button>
                ))}
            </div>
            <button className="v-access" onClick={() => setModal('access')}>
              <Accessibility size={17} />
              {t('Accessibilité', 'Toegankelijkheid', 'Accessibility')}
            </button>
          </div>
        </footer>
      )}
      {modal && (
        <Overlay
          key={modal + (item?.id || '')}
          close={() => {
            setItem(null)
            setModal('')
          }}
          label={modal === 'detail' ? title(item, lang) : modal}
        >
          {modal === 'search' ? (
            <>
              <h2>{t('Que cherchez-vous ?', 'Wat zoekt u?', 'What are you looking for?')}</h2>
              <SearchBox env={env} auto />
            </>
          ) : modal === 'access' ? (
            <>
              <h2>{t('Accessibilité', 'Toegankelijkheid', 'Accessibility')}</h2>
              <div className="v-prefs">
                {Object.entries(access).map(([k, v]) => (
                  <label key={k}>
                    {v}
                    <input
                      type="checkbox"
                      checked={!!prefs[k]}
                      onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })}
                    />
                  </label>
                ))}
              </div>
            </>
          ) : modal === 'collection' ? (
            <>
              <h2>{text(labelTypes[collection], lang)}</h2>
              <List env={env} items={c[collection] || []} />
            </>
          ) : find ? (
            <Details env={env} entry={find} />
          ) : null}
        </Overlay>
      )}
    </div>
  )
}
