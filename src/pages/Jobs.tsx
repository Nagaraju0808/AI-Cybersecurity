import { useState } from 'react'
import { Link } from 'react-router-dom'
import jobs from '../../content/jobs.json'
import { Bar, Dialog } from '../components/ui.tsx'
import { iso, nice } from '../lib/plan.ts'
import { JOB_STATUS, WEB, type Row, type Rows } from '../lib/schema.ts'
import { useStore } from '../lib/session.tsx'

type Job = Rows['job_applications']
const EMPTY: Job = { company: '', role: '', link: '', applied_on: null, status: 'saved', notes: '' }

export function Jobs() {
  const store = useStore()
  const [edit, setEdit] = useState<(Job & { id?: string }) | null>(null)
  const list = store.all('job_applications').sort((a, b) => (b.applied_on ?? '9999').localeCompare(a.applied_on ?? '9999') || a.company.localeCompare(b.company))
  const sent = list.filter((j) => j.status !== 'saved' && j.applied_on).length
  const tick = (id: string, text: string) => <label className="tick"><input type="checkbox" checked={!!store.get('checklist_items', id)?.done} onChange={(e) => store.save('checklist_items', id, { done: e.target.checked })} /><span>{text}</span></label>
  const ready = jobs.resume.filter((r) => store.get('checklist_items', r.id)?.done).length
  return (
    <div className="page narrow">
      <h1>Jobs</h1>
      <p className="intro">Look for: {jobs.titles.join(', ')}. {jobs.longTerm}</p>
      <section className="part">
        <h2>Application tracker</h2>
        <div className="bar-row"><Bar value={Math.min(sent, 20)} max={20} label="Applications sent" /><span className="tally">{sent} sent. The goal is 20 by Day 240</span></div>
        <div className="actions"><button type="button" className="button primary" onClick={() => setEdit(EMPTY)}>Add an application</button></div>
        {list.length === 0 ? <p className="muted">No applications yet. The plan starts them in Month 6, but you can add one now.</p> : (
          <ul className="sites panel">
            {list.map((j: Row<'job_applications'>) => (
              <li key={j.id}>
                <div className="grow"><b>{j.company}</b><p>{[j.role, j.applied_on && `Applied on ${nice(j.applied_on)}`].filter(Boolean).join('. ')}</p>{j.notes && <p className="muted note-text">{j.notes}</p>}{WEB.test(j.link) && <a href={j.link} target="_blank" rel="noreferrer">Job post</a>}</div>
                <span className="cost">{JOB_STATUS[j.status]}</span>
                <button type="button" className="button small" aria-label={`Change ${j.company}`} onClick={() => setEdit(j)}>Change</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="part">
        <h2>Resume checklist<small>{ready} of {jobs.resume.length}</small></h2>
        <ul className="ticks panel">{jobs.resume.map((r) => <li key={r.id}>{tick(r.id, r.text)}</li>)}</ul>
      </section>
      <section className="part">
        <h2>Interview questions</h2>
        <p>Answer each one aloud. Tick it when you can explain it without notes. This is a short starter set. The full lists come with Days 220–225.</p>
        {jobs.interview.map((t) => (
          <details key={t.topic} className="week panel"><summary><span className="grow"><b>{t.topic}</b></span><span className="tally">{t.questions.filter((_, i) => store.get('checklist_items', `interview-${t.day}-${i + 1}`)?.done).length} of {t.questions.length}</span></summary>
            <ul className="ticks">{t.questions.map((q, i) => <li key={q}>{tick(`interview-${t.day}-${i + 1}`, q)}</li>)}</ul>
            <p><Link to={`/day/${t.day}`}>Open Day {t.day}</Link></p>
          </details>
        ))}
      </section>
      {edit && <JobForm job={edit} onClose={() => setEdit(null)} />}
    </div>
  )
}

function JobForm({ job, onClose }: { job: Job & { id?: string }; onClose: () => void }) {
  const store = useStore()
  const [error, setError] = useState('')
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const link = f.link.trim()
    if (!f.company.trim()) return setError('Write the company name.')
    if (link && !WEB.test(link)) return setError('The link must start with https://')
    const status = f.status as Job['status']
    store.save('job_applications', job.id ?? crypto.randomUUID(), { company: f.company.trim(), role: f.role.trim(), link, status, applied_on: f.applied_on || (status !== 'saved' ? iso(new Date()) : null), notes: f.notes.trim() })
    onClose()
  }
  return (
    <Dialog title={job.id ? 'Change application' : 'Add an application'} onClose={onClose}>
      <form onSubmit={submit}>
        <label className="field"><span>Company</span><input name="company" required maxLength={200} defaultValue={job.company} /></label>
        <label className="field"><span>Role</span><input name="role" maxLength={200} defaultValue={job.role} /></label>
        <label className="field"><span>Link to the job post</span><input name="link" inputMode="url" placeholder="https://…" defaultValue={job.link} /></label>
        <div className="two"><label className="field"><span>Status</span><select name="status" defaultValue={job.status}>{Object.entries(JOB_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="field"><span>Applied on</span><input name="applied_on" type="date" defaultValue={job.applied_on ?? ''} /></label></div>
        <label className="field"><span>Notes</span><textarea name="notes" rows={3} maxLength={5000} defaultValue={job.notes} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions"><button className="button primary">Save</button><button type="button" className="button" onClick={onClose}>Cancel</button>
          {job.id && <button type="button" className="button danger" onClick={() => { if (confirm(`Delete the application to ${job.company}?`)) { store.remove('job_applications', job.id!); onClose() } }}>Delete</button>}</div>
      </form>
    </Dialog>
  )
}
