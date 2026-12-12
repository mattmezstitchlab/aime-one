import { officialSnapshot, resolveTokens, activeTheme } from '../lib/native.js'
import type { CSSProperties } from 'react'

// Une seule résolution de la charte, tant pour le lecteur embarqué que pour le canevas.
export const official = officialSnapshot()
export const tokens = resolveTokens(official.tokens, activeTheme(official), null)
export function cssFromSystem(values: Map<string, any>, layout: { contentWidth: number }): CSSProperties {
  return {
    '--ds-ink': values.get('color.fg')?.value,
    '--ds-muted': values.get('color.fg.muted')?.value,
    '--ds-bg': values.get('color.bg')?.value,
    '--ds-line': values.get('color.border')?.value,
    '--ds-width': layout.contentWidth + 'px',
    '--ds-radius': values.get('button.radius')?.value + 'px',
    '--ds-font': values.get('font.family.sans')?.value,
  } as CSSProperties
}
export const systemCss = cssFromSystem(tokens, official.layout)
