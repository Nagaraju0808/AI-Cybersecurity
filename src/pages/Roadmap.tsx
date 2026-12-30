import course from 'virtual:course'
import { Link } from 'react-router-dom'
import projects from '../../content/projects.json'
import { Tile } from '../components/art.tsx'
import { Bar, Check, Text } from '../components/ui.tsx'
import { day, daysIn, doneDays, nextDay } from '../lib/plan.ts'
import { useStore } from '../lib/session.tsx'

/** The month in which the first version of each project is ready, and the day. */
const GOALS: Record<number, [number, number]> = { 4: [0, 121], 6: [1, 184], 7: [2, 205] }

export function Roadmap() {
  const done = doneDays(useStore())
  const next = nextDay(done)
  const at = next ? day(next) : null
  const count = (r: { first: number; last: number }) => daysIn(r).filter((d) => done.has(d.day)).length
  return (
    <div className="page narrow">
      <h1>Roadmap</h1>
      <p className="intro">8 months, 34 weeks and 240 days. Every day is open. Follow the order, or jump to any day.</p>
      <ol className="path">
      {course.months.map((m) => {
        const state = count(m) === m.last - m.first + 1 ? 'done' : at?.month === m.month ? 'now' : undefined
        const goal = GOALS[m.month]
        return (
        <li key={m.month} className="stage" data-month={m.month} data-s={state}>
        <span className="station" aria-hidden="true">{state === 'done' ? <Check /> : m.month}</span>
        <details className="month" open={at?.month === m.month}>
          <summary>
            <Tile month={m.month} />
            <span className="grow"><b>Month {m.month}: {m.title}</b><small>Days {m.first}–{m.last}{state === 'now' && ', you are here'}</small></span>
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
                      <span className="n" data-s={done.has(d.day) ? 'done' : d.day === next ? 'next' : undefined}>{done.has(d.day) ? <Check /> : d.day}</span>
                      <span className="grow"><Text>{d.learn}</Text><small>Day {d.day}{done.has(d.day) ? ', done' : d.day === next ? ', next' : ''}</small>{!d.full && <small>Full lesson coming soon</small>}</span>
                    </Link>
                  </li>
                ))}
                <li><Link to={`/week/${w.week}/sunday`}><span className="n">Sun</span><span className="grow">Sunday extra: 3 hours{!course.sundays.includes(w.week) && <small>Coming with the lessons for this week</small>}</span></Link></li>
              </ol>
            </details>
          ))}
        </details>
        {goal && <Link className="goal-stop" to="/projects"><b>Project {goal[0] + 1}: {projects[goal[0]].title}</b><span>First version ready on Day {goal[1]}</span></Link>}
        </li>
        )
      })}
      </ol>
    </div>
  )
}
