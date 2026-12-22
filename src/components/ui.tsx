import { useEffect, useRef, useState, type ReactNode } from 'react'
import { saveSetting, settings, useStore } from '../lib/session.tsx'
import { SAFETY, iso } from '../lib/plan.ts'
import { useNavigate } from 'react-router-dom'

/** Shows `code` marks from the roadmap as code. */
export function Text({ children }: { children: string }) {
  return <>{children.split('`').map((t, i) => (i % 2 ? <code key={i}>{t}</code> : t))}</>
}
export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  return <progress className="bar" value={value} max={max} aria-label={label}>{value} of {max}</progress>
}
export function SafetyBox() {
  return <aside className="safety" aria-label="Safety rule"><strong>Safety first</strong><p>{SAFETY}</p></aside>
}
export const Check = () => <svg className="check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>

/** Lesson text from our own content files. Handles every Copy button inside it. */
export function Html({ html }: { html: string }) {
  const [said, setSaid] = useState('')
  const copy = async (e: React.MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]')
    if (!b) return
    const text = b.closest('figure')!.querySelector('code')!.textContent!.replace(/\n$/, '')
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied' } catch { b.textContent = 'Select and copy' }
    setSaid(b.textContent)
    setTimeout(() => { b.textContent = 'Copy'; setSaid('') }, 1800)
  }
  return <><div className="prose" onClick={copy} dangerouslySetInnerHTML={{ __html: html }} /><span className="sr" role="status">{said}</span></>
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current!.showModal() }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="dialog-body"><h2>{title}</h2>{children}</div>
    </dialog>
  )
}

/** Stop for today, take a break, or stop the course. Nothing is ever deleted. */
export function StopButton({ place, className = 'button' }: { place?: { day: number; section: string }; className?: string }) {
  const store = useStore()
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<'today' | 'paused' | 'stopped'>('today')
  const [reason, setReason] = useState('')
  const [until, setUntil] = useState('')
  const save = () => {
    if (place) saveSetting(store, 'place', { last_day: place.day, last_section: place.section })
    if (kind !== 'today') saveSetting(store, 'status', { status: kind, status_reason: reason.trim(), status_since: iso(new Date()), resume_on: kind === 'paused' && until ? until : null })
    setOpen(false)
    go('/', { state: { stopped: kind } })
  }
  const options = [
    ['today', 'Stop for today', 'Your place is saved. Continue whenever you like.'],
    ['paused', 'Take a break', 'For a few days or longer, for example for exams or illness.'],
    ['stopped', 'Stop the course', 'Your progress and notes stay saved. You can start again at any time.'],
  ] as const
  return <>
    <button type="button" className={className} onClick={() => setOpen(true)}>Stop learning</button>
    {open && (
      <Dialog title="Stop learning" onClose={() => setOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); save() }}>
          <fieldset className="choices">
            <legend>You can stop for any reason. Missed days never count against you.</legend>
            {options.map(([v, t, d]) => (
              <label key={v} className="choice"><input type="radio" name="kind" checked={kind === v} onChange={() => setKind(v)} /><span><b>{t}</b><small>{d}</small></span></label>
            ))}
          </fieldset>
          {kind === 'paused' && <label className="field"><span>Back on (optional)</span><input type="date" min={iso(new Date())} value={until} onChange={(e) => setUntil(e.target.value)} /></label>}
          {kind !== 'today' && <label className="field"><span>Reason (optional, only you can see it)</span><input maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} /></label>}
          <div className="actions"><button className="button primary">{options.find((o) => o[0] === kind)![1]}</button><button type="button" className="button" onClick={() => setOpen(false)}>Keep learning</button></div>
        </form>
      </Dialog>
    )}
  </>
}
export const resume = (store: ReturnType<typeof useStore>) =>
  saveSetting(store, 'status', { status: 'active', status_reason: '', status_since: null, resume_on: null })
export { settings }
