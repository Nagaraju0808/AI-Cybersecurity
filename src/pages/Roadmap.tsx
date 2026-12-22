import course from 'virtual:course'
import { Link } from 'react-router-dom'
import { Bar, Check, Text } from '../components/ui.tsx'
import { day, daysIn, doneDays, nextDay } from '../lib/plan.ts'
import { useStore } from '../lib/session.tsx'

export function Roadmap() {
  const done = doneDays(useStore())
  const next = nextDay(done)
  const at = next ? day(next) : null
  const count = (r: { first: number; last: number }) => daysIn(r).filter((d) => done.has(d.day)).length
  return (
    <div className="page narrow">
      <h1>Roadmap</h1>
      <p className="intro">8 months, 34 weeks and 240 days. Every day is open. Follow the order, or jump to any day.</p>
      {course.months.map((m) => (
        <details key={m.month} className="month panel" open={at?.month === m.month}>
          <summary>
            <span className="grow"><b>Month {m.month}: {m.title}</b><small>Days {m.first}–{m.last}</small></span>
            <span className="tally">{count(m)} of {m.last - m.first + 1}</span>
            <Bar value={count(m)} max={m.last - m.first + 1} label={`Month ${m.month}`} />
          </summary>
          <p className="aim">{m.aim}</p>
          {course.weeks.filter((w) => w.month === m.month).map((w) => (
            <details key={w.week} className="week" open={at?.week === w.week}>
              <summary>
                <span className="grow"><b>Week {w.week}: {w.title}</b><small>Days {w.first}–{w.last}</small></span>
                <span className="tally">{count(w)} of {w.last - w.first + 1}</span>
                <Bar value={count(w)} max={w.last - w.first + 1} label={`Week ${w.week}`} />
              </summary>
              <ol className="days">
                {daysIn(w).map((d) => (
                  <li key={d.day}>
                    <Link to={`/day/${d.day}`} aria-current={d.day === next ? 'step' : undefined}>
                      <span className="n">{d.day}</span>
                      <span className="grow"><Text>{d.learn}</Text>{d.day === next && <small>Next</small>}{!d.full && <small>Full lesson coming soon</small>}</span>
                      {done.has(d.day) && <span className="done"><Check />Done</span>}
                    </Link>
                  </li>
                ))}
                <li><Link to={`/week/${w.week}/sunday`}><span className="n">Sun</span><span className="grow">Sunday extra: 3 hours{!course.sundays.includes(w.week) && <small>Coming with the lessons for this week</small>}</span></Link></li>
              </ol>
            </details>
          ))}
        </details>
      ))}
    </div>
  )
}
