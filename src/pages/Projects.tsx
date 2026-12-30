import { useState } from 'react'
import { Link } from 'react-router-dom'
import projects from '../../content/projects.json'
import { Tile } from '../components/art.tsx'
import { Bar, Text } from '../components/ui.tsx'
import { day } from '../lib/plan.ts'
import { GITHUB } from '../lib/schema.ts'
import { useStore } from '../lib/session.tsx'

export function Projects() {
  const store = useStore()
  return (
    <div className="page narrow">
      <h1>Projects</h1>
      <p className="intro">Three projects for your GitHub. You start the first one on Day 118. Tick each step when it is finished.</p>
      {projects.map((p, i) => {
        const id = (d: number) => `${p.id}-day-${d}`
        const n = p.days.filter((d) => store.get('checklist_items', id(d))?.done).length
        return (
          <section key={p.id} className="project" data-month={[4, 6, 7][i]}>
            <div className="band project-head"><div><h2>Project {i + 1}: {p.title}</h2><p>{p.about}</p></div><Tile month={[4, 6, 7][i]} /></div>
            <div className="bar-row"><Bar value={n} max={p.days.length} label={`Project ${i + 1}`} /><span className="tally">{n} of {p.days.length} steps</span></div>
            <LinkBox id={p.id} />
            <ul className="ticks">
              {p.days.map((d) => (
                <li key={d}><label className="tick"><input type="checkbox" checked={!!store.get('checklist_items', id(d))?.done} onChange={(e) => store.save('checklist_items', id(d), { done: e.target.checked })} /><span><Text>{day(d).practise ?? day(d).learn}</Text></span></label><Link to={`/day/${d}`}>Day {d}</Link></li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function LinkBox({ id }: { id: string }) {
  const store = useStore()
  const saved = store.get('project_links', id)?.url ?? ''
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const url = (draft ?? saved).trim()
    if (url && !GITHUB.test(url)) return setError('Use the full address, such as https://github.com/your-name/project')
    setError(''); setDraft(null)
    store.save('project_links', id, { url })
  }
  return (
    <form className="link-box" onSubmit={save}>
      <label className="field"><span>GitHub link</span><input inputMode="url" placeholder="https://github.com/…" value={draft ?? saved} onChange={(e) => setDraft(e.target.value)} /></label>
      <button className="button">Save link</button>
      {error && <p className="error" role="alert">{error}</p>}
      {saved && draft === null && <a href={saved} target="_blank" rel="noreferrer">Open on GitHub</a>}
    </form>
  )
}
