import course, { sundays, type Sunday } from 'virtual:course'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Html } from '../components/ui.tsx'
import { daysIn, doneDays, lastQuiz } from '../lib/plan.ts'
import { useStore } from '../lib/session.tsx'

export function SundayPage() {
  const n = Number(useParams().n)
  const store = useStore()
  const week = course.weeks[n - 1]
  const [plan, setPlan] = useState<Sunday | null>(null)
  useEffect(() => { setPlan(null); void sundays[n]?.().then((m) => setPlan(m.default)) }, [n])
  if (!week) return <div className="page"><h1>There is no such week</h1><p><Link to="/roadmap">Open the roadmap</Link></p></div>
  const done = doneDays(store)
  const open = daysIn(week).filter((d) => !done.has(d.day))
  const weak = daysIn(week).filter((d) => { const q = lastQuiz(store, d.day); return q && q.score <= 3 })
  const list = (ds: typeof open) => ds.map((d, i) => <span key={d.day}>{i > 0 && ', '}<Link to={`/day/${d.day}`}>Day {d.day}</Link></span>)
  return (
    <div className="page narrow">
      <p className="muted"><Link to="/roadmap">Week {n}: {week.title}</Link></p>
      <h1>Sunday plan for Week {n}</h1>
      <p className="intro">{plan?.intro ?? 'Sunday is your 5-hour day: the normal 2-hour lesson, 1 hour to catch up, 1½ hours for a weekly challenge and ½ hour for a recall test.'}</p>
      <section className="panel">
        <h2>What needs you this week</h2>
        <dl className="facts">
          <div><dt>Not done yet</dt><dd>{open.length ? list(open) : 'Nothing. Well done.'}</dd></div>
          <div><dt>Quiz score of 3 or less</dt><dd>{weak.length ? list(weak) : 'None'}</dd></div>
        </dl>
      </section>
      {!sundays[n] && <p className="soon">The weekly challenge is coming soon, with the full lessons for this week</p>}
      {plan?.parts.map((p) => {
        const id = `sunday-${n}-${p.id}`
        return (
          <section key={p.id} className="part">
            <h2>{p.title}<small>{p.minutes} minutes</small></h2>
            <Html html={p.html} />
            <label className="tick"><input type="checkbox" checked={!!store.get('checklist_items', id)?.done} onChange={(e) => store.save('checklist_items', id, { done: e.target.checked })} /><span>I finished this part</span></label>
          </section>
        )
      })}
    </div>
  )
}
