import { useStore } from '../lib/session.tsx'

export function NoteBox({ day }: { day: number }) {
  const store = useStore()
  const note = store.get('notes', `day-${day}`)
  const copies = store.all('notes').filter((n) => n.day === day && n.is_copy)
  const save = (id: string, body: string, is_copy: boolean) => store.save('notes', id, { day, body, is_copy })
  return (
    <div className="notebox">
      <label className="field"><span className="sr">My notes for Day {day}</span>
        <textarea rows={7} maxLength={100000} placeholder="Write what you learned, in your own words." value={note?.body ?? ''} onChange={(e) => save(`day-${day}`, e.target.value, false)} />
      </label>
      <p className="muted">Notes save by themselves, even without internet.</p>
      {copies.map((c) => (
        <div key={c.id} className="copy">
          <p><b>Copy from another device.</b> This note was changed in two places, so both versions are kept.</p>
          <pre className="copy-text">{c.body}</pre>
          <div className="actions">
            <button type="button" className="button" onClick={() => { save(`day-${day}`, `${note?.body ?? ''}\n\n${c.body}`.trim(), false); store.remove('notes', c.id) }}>Add it to my note</button>
            <button type="button" className="button" onClick={() => { if (confirm('Delete this copy? Your main note stays.')) store.remove('notes', c.id) }}>Delete this copy</button>
          </div>
        </div>
      ))}
    </div>
  )
}
