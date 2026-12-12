import { entries, mediaUrl } from '../lib/model.js'
import type { Lang, Site } from './studio'
async function file(source: string) {
  const r = await fetch(source, {
    credentials: source.startsWith('/') ? 'same-origin' : 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(20000),
  })
  if (!r.ok) throw Error('Ressource inaccessible : ' + source.split('?')[0])
  return r
}
export async function inline(source: string) {
  try {
    const b = await (await file(source)).blob()
    if (
      !/^(image\/(webp|png|jpeg|avif|gif)|video\/(mp4|webm)|font\/woff2|application\/(font-woff2|octet-stream))/.test(
        b.type,
      ) ||
      b.size > 20000000
    )
      throw Error()
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(b)
    })
  } catch {
    throw Error('Impossible d’embarquer ce média (format, taille, accès ou CORS) : ' + source.split('?')[0])
  }
}
const safe = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export async function standalone(site: Site, lang: Lang = 'fr') {
  const ids = new Set<string>(
    [
      ...site.hero.frames.map((f: any) => f.id),
      site.hero.videoUrl,
      ...entries(site).map((e) => e.item.img),
    ].filter(Boolean),
  )
  const media: Record<string, string> = {}
  const list = Array.from(ids)
  let total = 0
  const [js, css, font] = await Promise.all([
    file('/runtime/reader.js').then((x) => x.text()),
    file('/runtime/reader.css').then((x) => x.text()),
    inline('/type/outfit.woff2'),
  ])
  if (!js.includes('aime-offline-boot') || !css.includes('.visitor'))
    throw Error('Lecteur autonome introuvable.')
  for (let n = 0; n < list.length; n += 4) {
    await Promise.all(
      list.slice(n, n + 4).map(async (id) => {
        const uri = await inline(mediaUrl(id))
        total += uri.length
        if (total > 55000000) throw Error('Les médias dépassent 55 Mo. Réduisez leur taille.')
        media[id] = uri
      }),
    )
  }
  const data = JSON.stringify({ site, media, lang })
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>${safe(site.content.name)}</title><style>@font-face{font-family:Outfit;font-style:normal;font-weight:100 900;src:url(${font}) format('woff2')}body{margin:0} ${css.replace(/<\/style/gi, '<\\/style')}</style></head><body><main id="release"></main><script id="aime-embedded" type="application/json">${data}</script><script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
}
