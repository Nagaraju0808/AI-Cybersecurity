import { useState } from 'react'
import { Link } from 'react-router-dom'
import commands from '../../content/commands.json'
import resources from '../../content/resources.json'
import { nice } from '../lib/plan.ts'

const COST: Record<string, string> = { free: 'Free', part: 'Partly free', unknown: 'Not confirmed' }

export function Resources() {
  const [q, setQ] = useState('')
  const [copied, setCopied] = useState('')
  const find = q.trim().toLowerCase()
  const shown = commands.filter((c) => `${c.command} ${c.does} day ${c.day}`.toLowerCase().includes(find))
  const copy = async (text: string) => { try { await navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(''), 1800) } catch { /* the text can still be selected by hand */ } }
  return (
    <div className="page narrow">
      <h1>Resources</h1>
      <p className="intro">This website is your main teacher. Use these to find a command again, or for extra practice.</p>
      <section className="part">
        <h2>Commands</h2>
        <label className="field search"><span>Search commands</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: delete" /></label>
        <p className="muted" role="status">{shown.length} of {commands.length} commands. New ones are added with each lesson.</p>
        <ul className="commands panel">
          {shown.map((c) => <li key={c.command}><div className="grow"><code>{c.command}</code><p>{c.does}. <Link to={`/day/${c.day}`}>Day {c.day}</Link></p></div><button type="button" className="button small" aria-label={`Copy ${c.command}`} onClick={() => copy(c.command)}>{copied === c.command ? 'Copied' : 'Copy'}</button></li>)}
          {!shown.length && <li>No command matches “{q}”.</li>}
        </ul>
      </section>
      <section className="part">
        <h2>Practice sites</h2>
        <p className="muted">Each link was opened on {nice(resources.checked)}. “Free” appears only where the site itself says so.</p>
        <ul className="sites panel">
          {resources.items.map((r) => <li key={r.url}><div className="grow"><a href={r.url} target="_blank" rel="noreferrer">{r.site}</a><p>{r.topic}. Weeks {r.weeks}.</p><p className="muted">{r.note}</p></div><span className="cost">{COST[r.cost]}</span></li>)}
        </ul>
      </section>
    </div>
  )
}
