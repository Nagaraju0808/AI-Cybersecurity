import course from 'virtual:course'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { allDone, dayWord, leftIn, monthOf, TOTAL, weekOf } from '../lib/plan.ts'
import { Art } from './art.tsx'
import { Check } from './ui.tsx'

/** A round seal with 16 soft points. */
const SEAL = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 49 : 56, a = (i * Math.PI) / 16
  return `${(60 + r * Math.sin(a)).toFixed(1)} ${(60 - r * Math.cos(a)).toFixed(1)}`
}).join('L')

/** The badge for a month: its own drawing on a seal with a ribbon. */
export const MonthBadge = ({ month, on }: { month: number; on: boolean }) => (
  <svg className="badge" data-month={month} data-on={on || undefined} viewBox="0 0 120 140" aria-hidden="true">
    <path className="ribbon" d="M34 96L24 138l19-9 13 11 6-34zM86 96l10 42-19-9-13 11-6-34z" />
    <path className="seal" d={`M${SEAL}z`} />
    <circle className="field" cx="60" cy="60" r="41" />
    <svg x="28" y="36" width="64" height="48"><Art month={month} /></svg>
  </svg>
)

/** The badge for a week: its number on a small shield. */
export const WeekBadge = ({ week, month, on }: { week: number; month: number; on: boolean }) => (
  <svg className="badge" data-month={month} data-on={on || undefined} viewBox="0 0 48 54" aria-hidden="true">
    <path className="seal" d="M24 4l18 6v18c0 11-8 18-18 22C14 46 6 39 6 28V10z" />
    <text x="24" y="31" textAnchor="middle">{week}</text>
  </svg>
)

/** All badges on Home: one row for each month, with the weeks inside it. */
export function Badges({ done }: { done: Set<number> }) {
  const weeks = course.weeks.filter((w) => allDone(done, w)).length
  const months = course.months.filter((m) => allDone(done, m)).length
  return (
    <section className="panel full badges" aria-labelledby="badges">
      <h2 id="badges">Your badges</h2>
      <p>You have {weeks} of {course.weeks.length} week badges and {months} of {course.months.length} month badges. Finish every day of a week or a month to get its badge. There is no time limit.</p>
      <ul>
        {course.months.map((m) => {
          const on = allDone(done, m)
          return (
            <li key={m.month}>
              <MonthBadge month={m.month} on={on} />
              <div>
                <b>Month {m.month}: {m.title}</b>
                <small>{on ? 'Badge earned' : `${dayWord(leftIn(done, m))} left`}</small>
                <ol>{course.weeks.filter((w) => w.month === m.month).map((w) => {
                  const got = allDone(done, w)
                  return <li key={w.week}><WeekBadge week={w.week} month={m.month} on={got} /><span className="sr">Week {w.week}: {got ? 'badge earned' : `${dayWord(leftIn(done, w))} left`}</span></li>
                })}</ol>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Shown once, right after "Mark as done". It names the badge if this day completed a week or a month. */
export function Cheer({ n, done }: { n: number; done: Set<number> }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { box.current?.scrollIntoView({ block: 'center' }) }, [])
  const w = weekOf(n), m = monthOf(n)
  // A month always ends with the end of a week, so a finished month also means a finished week.
  const week = allDone(done, w), month = allDone(done, m), all = done.size === TOTAL
  const badge: ReactNode = week ? <div className="won"><WeekBadge week={w.week} month={m.month} on />{month && <MonthBadge month={m.month} on />}</div> : <span className="tick"><Check /></span>
  return (
    <div ref={box} className="cheer" role="status" data-badge={week || undefined}>
      <div className="stage-art">{badge}<span className="bits" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span></div>
      <div>
        <h2>{all ? 'You finished all 240 days' : month ? `Month ${m.month} is complete` : week ? `Week ${w.week} is complete` : `Day ${n} is done`}</h2>
        <p>{all ? 'You did the whole plan, from the first Linux command to job preparation.'
          : month ? `You earned two badges: Week ${w.week} and Month ${m.month}, ${m.title}.`
          : week ? `You earned the badge for Week ${w.week}, ${w.title}.`
          : `${dayWord(leftIn(done, w))} left for the Week ${w.week} badge. You can rest now, or continue whenever you like.`}</p>
        {week && <p><Link to="/#badges">See all your badges</Link></p>}
      </div>
    </div>
  )
}
