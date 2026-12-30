import { lessons, type Lesson } from 'virtual:course'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Art } from '../components/art.tsx'
import { Cheer } from '../components/badges.tsx'
import { NoteBox } from '../components/NoteBox.tsx'
import { Quiz } from '../components/Quiz.tsx'
import { Check, Html, SafetyBox, StopButton, Text } from '../components/ui.tsx'
import { day, doneDays, iso, minutes, nice, setDone, TOTAL } from '../lib/plan.ts'
import { saveSetting, settings, useStore } from '../lib/session.tsx'

export function LessonPage() {
  const n = Number(useParams().n)
  if (!Number.isInteger(n) || n < 1 || n > TOTAL) return <div className="page"><h1>There is no Day {String(useParams().n)}</h1><p><Link to="/roadmap">Open the roadmap</Link></p></div>
  return <LessonView key={n} n={n} />
}

function LessonView({ n }: { n: number }) {
  const store = useStore()
  const { hash } = useLocation()
  const d = day(n)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [failed, setFailed] = useState(false)
  const done = doneDays(store)
  const isDone = done.has(n)
  const [cheer, setCheer] = useState(false)
  const doneAt = store.get('day_progress', `day-${n}`)?.done_at

  useEffect(() => { if (d.full) lessons[n]().then((m) => setLesson(m.default), () => setFailed(true)) }, [n])

  const time = minutes(!!lesson?.sections.some((s) => s.id === 'python'))
  const parts: { id: string; title: string; body: ReactNode }[] = [
    ...(lesson?.sections.map((s) => ({ id: s.id, title: s.title, body: <Html html={s.html} /> })) ?? []),
    ...(lesson ? [{ id: 'quiz', title: 'Quiz', body: <Quiz day={n} questions={lesson.quiz} /> }] : []),
    { id: 'notes', title: 'My notes', body: <NoteBox day={n} /> },
  ]
  const ready = !d.full || !!lesson
  const section = usePlace(n, ready, parts.map((p) => p.id).join())

  useEffect(() => { if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [ready, hash])

  const mark = () => {
    setDone(store, n, !isDone)
    setCheer(!isDone)
    if (!isDone && !settings(store).startDate) saveSetting(store, 'main', { start_date: iso(new Date()) })
  }
  return (
    <div className="page lesson">
      <ReadBar />
      <header className="band lesson-head">
        <div>
          <div className="top"><p><Link to="/roadmap">Month {d.month}, Week {d.week}</Link></p>{!isDone && <StopButton className="button small stop-top" place={{ day: n, section }} />}</div>
          <h1>Day {n}: <Text>{d.learn}</Text></h1>
          {lesson && <section aria-labelledby="goal" className="goal"><h2 id="goal">Goal for today</h2><p>{lesson.goal}</p></section>}
        </div>
        <Art month={d.month} />
      </header>
      <article>
        {d.safety && <SafetyBox />}
        {!d.full && (
          <section className="panel outline">
            <p className="soon">Full lesson coming soon</p>
            <dl className="facts">
              <div><dt>Goal</dt><dd><Text>{d.learn}</Text></dd></div>
              <div><dt>Practice</dt><dd><Text>{d.practise ?? d.learn}</Text></dd></div>
              <div><dt>Result</dt><dd><Text>{d.result}</Text></dd></div>
            </dl>
          </section>
        )}
        {d.full && !lesson && <p role="status">{failed ? 'This lesson could not be opened. Check your internet and reload the page.' : 'Opening the lesson…'}</p>}
        {ready && parts.map((p) => (
          <section key={p.id} id={p.id} className="part" aria-labelledby={`${p.id}-t`}>
            <h2 id={`${p.id}-t`}>{p.title}{lesson && time[p.id] && <small>{time[p.id]} minutes{p.id === 'explanation' && ', with the commands'}</small>}</h2>
            {p.id === 'practice' && <p className="finish"><b>Result for today:</b> <Text>{d.result}</Text></p>}
            {p.body}
          </section>
        ))}
        {isDone && cheer && <Cheer n={n} done={done} />}
        {ready && <section className="finish-row" aria-label="Finish the day">
          {isDone
            ? <p className="is-done" role={cheer ? undefined : 'status'}><Check /><b>Day {n} is done</b>{doneAt && <span> on {nice(doneAt)}</span>}</p>
            : <button type="button" className="button primary big" onClick={mark}>Mark Day {n} as done</button>}
          {isDone && <button type="button" className="button" onClick={mark}>Undo</button>}
          {!isDone && <StopButton place={{ day: n, section }} />}
        </section>}
        <nav className="prev-next" aria-label="Other days">
          {n > 1 ? <Link className="button" to={`/day/${n - 1}`}>Previous: Day {n - 1}</Link> : <span />}
          {n < TOTAL && <Link className={isDone ? 'button primary' : 'button'} to={`/day/${n + 1}`}>Next: Day {n + 1}</Link>}
        </nav>
      </article>
      {lesson && (
        <aside className="toc">
          <nav aria-label="On this page">
            <h2>On this page</h2>
            {parts.map((p) => <a key={p.id} href={`#${p.id}`} aria-current={section === p.id ? 'true' : undefined}>{p.title}{time[p.id] && <small>{time[p.id]} min</small>}</a>)}
          </nav>
          {!isDone && <StopButton place={{ day: n, section }} />}
        </aside>
      )}
    </div>
  )
}

/** Shows how much of the lesson is behind the reader. */
function ReadBar() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const read = () => {
      const all = document.documentElement.scrollHeight - innerHeight
      bar.current?.style.setProperty('transform', `scaleX(${all > 0 ? Math.min(scrollY / all, 1) : 0})`)
    }
    read()
    addEventListener('scroll', read, { passive: true })
    return () => removeEventListener('scroll', read)
  }, [])
  return <div className="read-bar" aria-hidden="true"><div ref={bar} /></div>
}

/** Knows which part is on the screen, and remembers it so "Continue" can return to it. */
function usePlace(n: number, ready: boolean, ids: string) {
  const store = useStore()
  const [at, setAt] = useState('')
  const moved = useRef(false)
  useEffect(() => {
    if (!ready) return
    const read = () => {
      let now = ''
      for (const id of ids.split(',')) { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * 0.4) now = id }
      setAt(now)
    }
    const scroll = () => { moved.current = true; read() }
    read()
    addEventListener('scroll', scroll, { passive: true })
    return () => removeEventListener('scroll', scroll)
  }, [ready, ids])
  useEffect(() => {
    if (!moved.current) return
    const t = setTimeout(() => {
      const s = settings(store)
      if (s.lastDay !== n || s.lastSection !== at) saveSetting(store, 'place', { last_day: n, last_section: at })
    }, 2500)
    return () => clearTimeout(t)
  }, [at, n])
  return at
}
