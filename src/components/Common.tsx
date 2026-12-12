import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronDown, Globe2, LoaderCircle, X, ArrowLeft } from 'lucide-react'
import { langues } from '../../lib/model.js'
import type { Lang, StudioContext } from '../studio'
export function Spinner({ fullscreen = false }: { fullscreen?: boolean }) {
  return (
    <div role="status" className={fullscreen ? 'boot' : 'loader'}>
      {fullscreen && <div className="brand">AIME ONE</div>}
      <LoaderCircle size={21} className="spin" />
      <span className="sr-only">Chargement…</span>
    </div>
  )
}
export function Modal({
  title,
  kicker,
  close,
  children,
  wide = false,
}: {
  title: string
  kicker?: string
  close: () => void
  children: ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      className={'dialog ' + (wide ? 'wide' : '')}
      ref={ref}
      onCancel={(e) => {
        e.stopPropagation()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-body stack">
        <div className="flex gap-4 justify-between items-start">
          <div>
            {kicker && <div className="cap mb-2">{kicker}</div>}
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon" onClick={close} aria-label="Fermer">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function LangSwitch({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <label className="langswitch">
      <Globe2 size={14} />
      {lang.toUpperCase()} <ChevronDown size={12} />
      <select aria-label="Langue du contenu" value={lang} onChange={(e) => onChange(e.target.value as Lang)}>
        {langues.map((l) => (
          <option key={l} value={l}>
            {l.toUpperCase()}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Tool({
  ctx,
  title,
  children,
  actions,
}: {
  ctx: StudioContext
  title: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <section className="tool-screen">
      <div className="tool-header">
        <button
          className="subtle"
          onClick={() =>
            ctx.setPanel(!ctx.trial && ctx.current.model && ctx.current.id === 'starter' ? 'home' : 'editor')
          }
        >
          <ArrowLeft size={16} />{' '}
          <span>{!ctx.trial && ctx.current.model && ctx.current.id === 'starter' ? 'Accueil' : 'Éditeur'}</span>
        </button>
        <div className="rule-v" />
        <h1>{title}</h1>
        <div className="flex gap-2 items-center ml-auto">{actions}</div>
      </div>
      <div className="tool-scroll">{children}</div>
    </section>
  )
}
export function Field({
  label,
  value,
  set,
  rows = 0,
  placeholder,
  type = 'text',
  max = 6000,
}: {
  label: string
  value: string
  set: (s: string) => void
  rows?: number
  placeholder?: string
  type?: string
  max?: number
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {rows ? (
        <textarea
          aria-label={label}
          maxLength={max}
          value={value || ''}
          rows={rows}
          onChange={(e) => set(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          aria-label={label}
          maxLength={max}
          type={type}
          value={value || ''}
          onChange={(e) => set(e.target.value)}
          placeholder={placeholder}
        />
      )}
      {label === 'Nom du site' && !value.trim() && (
        <small role="alert" className="danger-text">
          Un nom est obligatoire.
        </small>
      )}
    </label>
  )
}
export function CheckField({
  label,
  checked,
  set,
}: {
  label: string
  checked: boolean
  set: (v: boolean) => void
}) {
  return (
    <label className="checkfield">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => set(e.target.checked)} />
    </label>
  )
}
export function Range({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '%',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  suffix?: string
  onChange: (n: number) => void
}) {
  return (
    <label className="field">
      <span className="flex justify-between">
        {label}
        <strong>
          {value.toLocaleString('fr')} {suffix}
        </strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}
