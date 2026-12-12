import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Visitor } from './viewer/Visitor'
import './viewer/visitor.css'
const { site, media, lang } = JSON.parse(document.getElementById('aime-embedded')!.textContent!)
const app = createRoot(document.getElementById('release')!)
flushSync(() => app.render(<Visitor site={site} initialLang={lang} media={media} offline />))
if (window.parent !== window) {
  const el = document.querySelector<HTMLElement>('[data-visitor]')
  window.parent.postMessage(
    {
      type: 'aime-offline-boot',
      identity: el?.dataset.visitor,
      active: el?.dataset.current,
      events: site.content.events.length,
      places: site.content.places.length,
      heading: !!el?.querySelector('h1'),
    },
    '*',
  )
}
