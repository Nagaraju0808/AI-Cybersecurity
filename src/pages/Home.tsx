import course from 'virtual:course'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Art } from '../components/art.tsx'
import { Badges } from '../components/badges.tsx'
import { Check, resume, StopButton, Text } from '../components/ui.tsx'
import { day, daysIn, doneDays, finishDate, fromIso, HOURS, iso, lastQuiz, monthOf, nextDay, nice, TOTAL, WEEK_HOURS, weekOf } from '../lib/plan.ts'
import { settings, useStore } from '../lib/session.tsx'

const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function Home() {
  const store = useStore()
  const at = useLocation()
  const flash = at.state as { stopped?: string } | null
  useEffect(() => { if (at.hash) document.getElementById(at.hash.slice(1))?.scrollIntoView() }, [at.hash])
  const s = settings(store)
  const done = doneDays(store)
  const n = nextDay(done)
  const now = new Date()
  const sunday = now.getDay() === 0
  const quiz = lastQuiz(store)
  const away = s.status !== 'active'
  const back = s.resumeOn && s.resumeOn <= iso(now)
  // If the learner stopped in the middle of an unfinished lesson, go back to that place.
  const placed = s.lastDay && !done.has(s.lastDay) ? s.lastDay : null
  const show = placed ?? n
  const lesson = show ? day(show) : null
  const to = show ? `/day/${show}${placed && s.lastSection ? `#${s.lastSection}` : ''}` : '/roadmap'
  const hello = s.name ? `${s.name}, ` : ''
  const fact = !lesson ? 'all 240 days are done.' : s.status === 'paused' ? (back ? 'your break ends today.' : 'you are on a break.') : s.status === 'stopped' ? 'the course is stopped.' : `Day ${lesson.day} is ready.`
  const title = hello + fact
  const count = (r: { first: number; last: number }) => daysIn(r).filter((d) => done.has(d.day)).length
  const week = lesson && weekOf(lesson.day), month = lesson && monthOf(lesson.day)

  return (
    <div className="page home">
      <section className="band hero" aria-labelledby="hello">
        <div className="hero-text">
          <p>{NAMES[now.getDay()]}, {nice(now)}. {away ? 'No study is planned.' : sunday ? 'This is your 5-hour day.' : 'This is a 2-hour day.'}</p>
          <h1 id="hello">{title[0].toUpperCase() + title.slice(1)}</h1>
          {away ? <>
            <p className="lead">Your {done.size} completed {done.size === 1 ? 'day' : 'days'} and all your notes are safe. Nothing counts against you.</p>
            <dl className="facts">
              {s.since && <div><dt>Since</dt><dd>{nice(s.since)}</dd></div>}
              {s.resumeOn && <div><dt>Back on</dt><dd>{nice(s.resumeOn)}</dd></div>}
              {s.reason && <div><dt>Reason</dt><dd>{s.reason}</dd></div>}
            </dl>
            <div className="actions"><button type="button" className="button primary big" onClick={() => resume(store)}>Start again{lesson && ` from Day ${lesson.day}`}</button></div>
          </> : lesson ? <>
            <p className="lead"><Text>{lesson.learn}</Text></p>
            <dl className="facts">
              {lesson.practise && <div><dt>Practice</dt><dd><Text>{lesson.practise}</Text></dd></div>}
              <div><dt>Result</dt><dd><Text>{lesson.result}</Text></dd></div>
            </dl>
            {!lesson.full && <p className="soon">Full lesson coming soon</p>}
            <div className="actions"><Link className="button primary big" to={to}>{done.size || placed ? 'Continue' : 'Start'} Day {lesson.day}</Link><StopButton /></div>
            {flash?.stopped === 'today' ? <p role="status">Stopped for today. Your place is saved.</p> : placed && <p>You go back to the place where you stopped.</p>}
          </> : <>
            <p className="lead">You completed the whole plan. You can open any lesson again from the roadmap.</p>
            <div className="actions"><Link className="button primary big" to="/roadmap">Open the roadmap</Link></div>
          </>}
        </div>
        <Art month={month ? month.month : 8} />
        {week && <nav className="week-strip" aria-label={`Days of Week ${week.week}`}>
          <b>Week {week.week}: {week.title}</b>
          <ol>{daysIn(week).map((d) => <li key={d.day}><Link to={`/day/${d.day}`} data-s={done.has(d.day) ? 'done' : d.day === show ? 'next' : undefined} aria-label={`Day ${d.day}${done.has(d.day) ? ', done' : d.day === show ? ', next' : ''}`}>{done.has(d.day) ? <Check /> : d.day}</Link></li>)}</ol>
        </nav>}
      </section>

      <div className="grid">
        <section className="panel full progress">
          <div>
            <h2>Your progress</h2>
            <p className="figure">{done.size}<span> of {TOTAL} days</span></p>
            <dl className="numbers">
              {week && <div><dt>Week {week.week}</dt><dd>{count(week)} of {week.last - week.first + 1}</dd></div>}
              {month && <div><dt>Month {month.month}</dt><dd>{count(month)} of {month.last - month.first + 1}</dd></div>}
              <div><dt>Last quiz</dt><dd>{quiz ? `${quiz.score} of ${quiz.total}` : '–'}</dd></div>
            </dl>
          </div>
          <div>
            <DayMap done={done} next={show} />
            <p className="muted">{done.size === TOTAL ? 'Every day is done.' : away ? 'The plan waits for you.' : <>{s.startDate && fromIso(s.startDate) > now ? `You start on ${nice(s.startDate)}. ` : ''}At one lesson a day, you finish on {nice(finishDate(TOTAL - done.size, s.startDate))}.</>}</p>
          </div>
        </section>
        <Badges done={done} />
        {month && <section className="panel full aim-panel">
          <h2>What you are working towards</h2>
          <p className="lead">{month.aim}</p>
          <Link to="/roadmap">See all 8 months</Link>
        </section>}

        <section className="panel half">
          <h2>Your week: {WEEK_HOURS} hours</h2>
          <ul className="hours">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <li key={d} data-today={d === now.getDay()}><b>{HOURS[d]} h</b><i className={`h${HOURS[d]}`} /><span><span className="sr">{NAMES[d]}</span><span aria-hidden="true">{NAMES[d].slice(0, 3)}</span></span></li>
            ))}
          </ul>
        </section>
        {week && <section className="panel half">
          <h2>Sunday: 5 hours</h2>
          <ul className="plain">
            <li><b>2 hours</b> The normal lesson for that day</li>
            <li><b>1 hour</b> Catch up on open days and weak quizzes</li>
            <li><b>1½ hours</b> The weekly challenge</li>
            <li><b>½ hour</b> Recall test, without looking</li>
          </ul>
          <div className="actions"><Link className="button" to={`/week/${week.week}/sunday`}>Open the Sunday plan for Week {week.week}</Link></div>
        </section>}
      </div>
    </div>
  )
}

/** One square for each day, one column for each week. */
function DayMap({ done, next }: { done: Set<number>; next: number | null }) {
  return (
    <div className="map" role="img" aria-label={`${done.size} of 240 days are done.${next ? ` The next one is Day ${next}.` : ''}`}>
      {course.months.map((m) => {
        const weeks = course.weeks.filter((w) => w.month === m.month)
        return (
          <div key={m.month} className={`map-month w${weeks.length}`} data-month={m.month}>
            <div className="map-weeks">{weeks.map((w) => <div key={w.week}>{daysIn(w).map((d) => <i key={d.day} data-s={done.has(d.day) ? 'done' : d.day === next ? 'next' : undefined} />)}</div>)}</div>
            <span><span className="month-word">Month </span>{m.month}</span>
          </div>
        )
      })}
    </div>
  )
}
