import type { Lang } from '../studio'
import { text } from '../../lib/model.js'
export const translate = (lang: Lang) => (fr: string, nl: string, en: string) =>
  lang === 'nl' ? nl : lang === 'en' ? en : fr
export function dateText(
  date: string,
  lang: Lang,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
) {
  if (!date) return ''
  return new Date(date.slice(0, 10) + 'T12:00:00').toLocaleDateString(
    lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-GB' : 'nl-BE',
    opts,
  )
}
export const seasons = {
  printemps: ['Printemps', 'Lente', 'Spring'],
  ete: ['Été', 'Zomer', 'Summer'],
  automne: ['Automne', 'Herfst', 'Autumn'],
  hiver: ['Hiver', 'Winter'],
}
export const seasonName = (key: string, lang: Lang) => text(seasons[key as keyof typeof seasons], lang)
export const viewLabels: Record<string, string[]> = {
  liste: ['Liste', 'Lijst', 'List'],
  agenda: ['Agenda', 'Agenda', 'Agenda'],
  calendrier: ['Calendrier', 'Kalender', 'Calendar'],
  cartes: ['Cartes', 'Kaarten', 'Cards'],
  timeline: ['Chronologie', 'Tijdlijn', 'Timeline'],
}
export const labelTypes: Record<string, string[]> = {
  people: ['Personnes', 'Personen', 'People'],
  places: ['Lieux', 'Plaatsen', 'Places'],
  events: ['Programme', 'Programma', 'Programme'],
  products: ['Produits', 'Producten', 'Products'],
  organizations: ['Organisations', 'Organisaties', 'Organizations'],
  services: ['Services', 'Diensten', 'Services'],
  projects: ['Projets', 'Projecten', 'Projects'],
  needs: ['Besoins', 'Behoeften', 'Needs'],
  resources: ['Ressources', 'Middelen', 'Resources'],
  media: ['Médias', 'Media', 'Media'],
  documents: ['Documents', 'Documenten', 'Documents'],
}
