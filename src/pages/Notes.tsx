import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Text } from '../components/ui.tsx'
import { day, nice } from '../lib/plan.ts'
import { useStore } from '../lib/session.tsx'

export function Notes() {
  const store = useStore()
  const [q, setQ] = useState('')
  const all = store.all('notes').filter((n) => n.body.trim()).sort((a, b) => a.day - b.day || Number(a.is_copy) - Number(b.is_copy))
  const find = q.trim().toLowerCase()
  const shown = all.filter((n) => `day ${n.day} ${day(n.day).learn} ${n.body}`.toLowerCase().includes(find))
  return (
    <div className="page narrow">
      <h1>Notes</h1>
      <label className="field search"><span>Search your notes</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="muted" role="status">{all.length === 0 ? 'No notes yet. Write your first one at the end of a lesson.' : `${shown.length} of ${all.length} ${all.length === 1 ? 'note' : 'notes'}`}</p>
      {all.length === 0 && <p><Link className="button" to="/day/1#notes">Write a note for Day 1</Link></p>}
      {shown.map((n) => (
        <article key={n.id} className="panel note">
          <h2><Link to={`/day/${n.day}#notes`}>Day {n.day}: <Text>{day(n.day).learn}</Text></Link></h2>
          {n.is_copy && <p className="soon">Copy from another device</p>}
          <p className="note-text">{n.body}</p>
          <p className="muted">Changed on {nice(n.updated_at)}</p>
        </article>
      ))}
    </div>
  )
}
