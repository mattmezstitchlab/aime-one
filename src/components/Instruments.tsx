import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Copy, Download, FileCode2, FileJson, Package, Link } from 'lucide-react'
import { type StudioContext, type Site, download, notifyError, tokens, autonomous, linkTo } from '../studio'
import { bundle, entries, mediaUrl, title, text } from '../../lib/model.js'
import { setting } from '../../lib/instruments.js'
import { standalone, inline } from '../export'
import { Field, Tool, LangSwitch } from './Common'
import { Simulator, placeOf } from '../viewer/Features'
import { dateText } from '../viewer/language'

export function Exports({ ctx, release }: { ctx: StudioContext; release: Site | null }) {
  const [status, setStatus] = useState(''),
    [err, setErr] = useState('')
  const c = ctx.current
  const share = location.origin + linkTo('?publication=' + c.id)
  async function save(kind: string) {
    if (!release) return
    setStatus(kind)
    setErr('')
    try {
      if (kind === 'html') {
        const code = await standalone(release, ctx.lang)
        download('aime-autonome.html', code, 'text/html;charset=utf-8')
      } else
        download(
          `aime-${kind}.json`,
          JSON.stringify(bundle(release, c.origin, c.edition, ctx.catalog.schemas, kind === 'bundle'), null, 2),
        )
      ctx.notify('Export préparé')
    } catch (e) {
      setErr(notifyError(e))
    } finally {
      setStatus('')
    }
  }
  return (
    <Tool title="Exports" ctx={ctx} actions={<LangSwitch lang={ctx.lang} onChange={ctx.setLang} />}>
      <div className="tool-page narrow">
        <div className="cap">
          {c.model
            ? 'Modèle public de démonstration'
            : release
              ? 'Publication · version ' + c.edition
              : 'Brouillon'}
        </div>
        <h2>{release?.content.name || ctx.site.content.name}</h2>
        {release ? (
          <>
            <p className="muted">
              Seul le contenu visible de {c.model ? 'la configuration d’origine' : 'la version publiée'} est
              exporté. Les modifications en brouillon ne sont jamais incorporées.
            </p>
            {!c.model && autonomous && (
              <p className="muted">Version locale uniquement · aucun lien public créé.</p>
            )}
            {!c.model && !autonomous && (
              <div className="share">
                <a href={share} target="_blank" rel="noreferrer">
                  <Link size={16} />
                  Ouvrir la publication <ArrowUpRight size={14} />
                </a>
                <button
                  className="secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(share)
                      ctx.notify('Lien copié')
                    } catch {
                      setErr('Copiez ce lien : ' + share)
                    }
                  }}
                >
                  <Copy size={14} />
                  Copier le lien
                </button>
              </div>
            )}
            <div className="export-list">
              {Object.entries({
                html: {
                  Icon: FileCode2,
                  label: 'Site HTML autonome',
                  note: 'Un seul fichier avec le lecteur, les médias, la police et les parcours. Sans tuiles distantes.',
                },
                config: {
                  Icon: FileJson,
                  label: 'Configuration et collections',
                  note: 'JSON · Données et références des médias pour un nouvel import.',
                },
                bundle: {
                  Icon: Package,
                  label: 'Bundle Studio',
                  note: 'JSON · Données, schémas et références du Design System.',
                },
              }).map(([id, { Icon, label, note }]) => (
                <button key={id} disabled={!!status} onClick={() => void save(id)}>
                  <Icon size={23} />
                  <span>
                    <b>{status === id ? 'Préparation…' : label}</b>
                    <small>{note}</small>
                  </span>
                  <Download size={17} />
                </button>
              ))}
            </div>
            {err && (
              <p className="danger-text" role="alert">
                {err}
              </p>
            )}
            {!c.model && (
              <button
                className="danger"
                onClick={() => {
                  if (confirm('Retirer la version publique de recette ?')) ctx.publish(true)
                }}
              >
                Retirer la publication
              </button>
            )}
          </>
        ) : (
          <div className="note stack">
            <p>
              Aucune publication. Pour éviter toute fuite, l’export d’un brouillon est désactivé. Publiez une
              version de recette pour l’exporter.
            </p>
            <button className="primary" onClick={ctx.showPublish}>
              Publier une version
            </button>
          </div>
        )}
        <p className="muted mt-6">
          Le HTML fonctionne hors connexion. Administration, formulaires serveur et fonds cartographiques en
          ligne n’y sont pas inclus. Un média externe non intégrable bloque l’export.
        </p>
      </div>
    </Tool>
  )
}
export function Economy({ ctx }: { ctx: StudioContext }) {
  return (
    <Tool
      title="Simulateur économique"
      ctx={ctx}
      actions={<LangSwitch lang={ctx.lang} onChange={ctx.setLang} />}
    >
      <div className="tool-page">
        <div className="cap">{ctx.site.content.name} · Hypothèses</div>
        <h2>Estimer l’activité</h2>
        <Simulator lang={ctx.lang} />
      </div>
    </Tool>
  )
}
const formats: Record<string, { label: string; w: number; h: number }> = {
  poster: { label: 'Affiche · 3:4', w: 1200, h: 1600 },
  square: { label: 'Carré · 1:1', w: 1200, h: 1200 },
  story: { label: 'Story · 9:16', w: 1080, h: 1920 },
  banner: { label: 'Bannière · 16:9', w: 1600, h: 900 },
  flyer: { label: 'Flyer · A5', w: 1184, h: 1680 },
  press: { label: 'Communiqué · A4', w: 1240, h: 1754 },
}
export function Communication({ ctx, site: draft }: { ctx: StudioContext; site: Site }) {
  const [released, showRelease] = useState(false)
  const release = ctx.current.model ? null : ctx.current.published
  const site = released && release ? release : draft
  const [format, setFormat] = useState<string>(setting(draft, 'communication', 'format') || 'poster'),
    [id, setId] = useState(site.content.events[0]?.id || ''),
    [custom, setCustom] = useState(''),
    [subline, setSub] = useState(''),
    [bg, setBg] = useState(''),
    [color, setColor] = useState(String(tokens.get('color.accent')?.value || '#141414')),
    [issue, setIssue] = useState(''),
    [ready, setReady] = useState(false)
  const source = (on: boolean) => {
    setCustom('')
    setSub('')
    setBg('')
    setId((on ? release : draft)?.content.events[0]?.id || '')
    showRelease(on)
  }
  const canvas = useRef<HTMLCanvasElement>(null)
  const { lang } = ctx
  const available = entries(site).map(({ type, item }) => {
    const media =
      type === 'media' &&
      !item.img &&
      item.url &&
      (/^(image|photo|illustration)/i.test(text(item.type)) || /\.(webp|png|jpe?g|avif)(\?|$)/i.test(item.url))
    return { type, item: media ? { ...item, img: item.url } : item }
  })
  const entry = available.find((x) => x.item.id === id)?.item
  const name = custom || (entry ? title(entry, lang) : site.content.name)
  const sub =
    subline ||
    (entry
      ? [dateText(entry.date, lang), entry.time, title(placeOf(site, entry), lang)].filter(Boolean).join(' · ')
      : text(site.content.description, lang))
  const photo = bg || entry?.img || site.hero.frames[0]?.id
  const spec = formats[format]
  const editable = (!ctx.current.model || ctx.dirty) && !(release && released)
  const sourceLabel = editable ? 'Brouillon' : released ? 'Publication v' + ctx.current.edition : 'Modèle'
  useEffect(() => {
    let cancelled = false
    setReady(false)
    setIssue('')
    const c = canvas.current!,
      { w, h } = spec
    c.width = w
    c.height = h
    const p = c.getContext('2d')!
    async function draw() {
      await document.fonts.load('500 36px Outfit')
      let img: HTMLImageElement | undefined
      if (photo) {
        img = new window.Image()
        img.src = await inline(mediaUrl(photo))
        await img.decode()
      }
      if (cancelled) return
      p.fillStyle = color
      p.fillRect(0, 0, w, h)
      if (img) {
        const ratio = Math.max(w / img.width, h / img.height)
        p.globalAlpha = 0.84
        p.drawImage(
          img,
          (w - img.width * ratio) / 2,
          (h - img.height * ratio) / 2,
          img.width * ratio,
          img.height * ratio,
        )
        p.globalAlpha = 1
      }
      const g = p.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#0005')
      g.addColorStop(0.3, '#0000')
      g.addColorStop(1, color)
      p.fillStyle = g
      p.fillRect(0, 0, w, h)
      const size = Math.min(w, h)
      const px = size * 0.065
      p.fillStyle = '#fff'
      p.font = `500 ${size * 0.031}px Outfit`
      p.fillText(site.content.name.toUpperCase(), px, px * 1.4, w - 2 * px)
      let fs = size * 0.088
      p.font = `500 ${fs}px Outfit`
      let row = ''
      const lines: string[] = []
      for (const word of name.split(' ')) {
        if (row && p.measureText(row + ' ' + word).width > w - 2 * px) {
          lines.push(row)
          row = ''
        }
        row += `${row ? ' ' : ''}${word}`
      }
      lines.push(row)
      if (lines.length > 5) fs *= 5 / lines.length
      p.font = `500 ${fs}px Outfit`
      lines.forEach((l, n) => p.fillText(l, px, h - 2 * px - (lines.length - 1 - n) * fs * 1.05, w - 2 * px))
      p.font = `400 ${size * 0.032}px Outfit`
      p.fillText(sub, px, h - px, w - 2 * px)
      if (editable) {
        p.font = `500 ${size * 0.02}px Outfit`
        p.fillText('BROUILLON', px, px * 2)
      }
      setReady(true)
    }
    draw().catch((e) => {
      if (!cancelled) setIssue(notifyError(e))
    })
    return () => {
      cancelled = true
    }
  }, [name, sub, photo, format, color, editable, site.content.name])
  function save(kind: string) {
    try {
      const img = canvas.current!.toDataURL('image/png')
      if (kind === 'png')
        canvas.current!.toBlob((b) => {
          if (b) download('aime-' + format + '.png', b)
        })
      else if (kind === 'json')
        download(
          'aime-communication.json',
          JSON.stringify(
            {
              format: 'aime-studio-import/v1',
              kind: 'studio-poster',
              layout: format,
              title: name,
              subtitle: sub,
              state: sourceLabel,
              image: img,
            },
            null,
            2,
          ),
        )
      else
        download(
          'aime-affiche.html',
          `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>AIME · Communication</title><style>body{margin:0;background:#111}img{display:block;width:auto;max-width:100%;max-height:100dvh;margin:auto}</style><img src="${img}" alt="${(name + ' · ' + sub).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"></html>`,
          'text/html',
        )
    } catch (e) {
      setIssue(notifyError(e))
    }
  }
  return (
    <Tool ctx={ctx} title="Communication Studio" actions={<LangSwitch lang={lang} onChange={ctx.setLang} />}>
      <div className="tool-page poster-grid">
        <div className="stack">
          <div className="cap">Composition · {sourceLabel}</div>
          {release && (
            <div className="switch">
              <button aria-pressed={!released} onClick={() => source(false)}>
                Brouillon
              </button>
              <button aria-pressed={released} onClick={() => source(true)}>
                Publié · v{ctx.current.edition}
              </button>
            </div>
          )}
          <label className="field">
            <span>Fiche source</span>
            <select
              value={id}
              onChange={(e) => {
                setId(e.target.value)
                setCustom('')
                setSub('')
                setBg('')
              }}
            >
              <option value="">Identité du site</option>
              {available.map(({ item }) => (
                <option key={item.id} value={item.id}>
                  {title(item, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Format</span>
            <select value={format} onChange={(e) => setFormat(e.target.value)}>
              {Object.entries(formats).map(([key, f]) => (
                <option key={key} value={key}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <Field label="Titre personnalisé" value={custom} set={setCustom} placeholder={name} max={158} />
          <Field label="Sous-titre personnalisé" value={subline} set={setSub} placeholder={sub} max={220} />
          <label className="field">
            <span>Image</span>
            <select value={bg} onChange={(e) => setBg(e.target.value)}>
              <option value="">Image de la source</option>
              {available
                .filter((x) => x.item.img)
                .map(({ item }) => (
                  <option key={item.id} value={item.img}>
                    {title(item, lang)}
                  </option>
                ))}
            </select>
          </label>
          <label className="checkfield">
            Teinte
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </label>
          {issue && (
            <p role="alert" className="danger-text">
              {issue}
            </p>
          )}
          <div className="flex gap-2 flex-wrap">
            {['png', 'html', 'json'].map((k) => (
              <button className="secondary" key={k} disabled={!ready} onClick={() => save(k)}>
                <Download size={15} />
                {k.toUpperCase()}
              </button>
            ))}
          </div>
          <p className="muted">
            Les champs vides suivent la fiche. Les personnalisations de cette composition ne modifient pas la
            source.
          </p>
        </div>
        <div className="poster-canvas">
          <canvas ref={canvas} aria-label={name} />
        </div>
      </div>
    </Tool>
  )
}
