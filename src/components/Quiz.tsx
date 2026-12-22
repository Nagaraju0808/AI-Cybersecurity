import { useState } from 'react'
import type { Lesson } from 'virtual:course'
import { lastQuiz, nice } from '../lib/plan.ts'
import { useStore } from '../lib/session.tsx'

export function Quiz({ day, questions }: { day: number; questions: Lesson['quiz'] }) {
  const store = useStore()
  const [answers, setAnswers] = useState<number[]>([])
  const [on, setOn] = useState(false)
  const last = lastQuiz(store, day)
  const finished = answers.length === questions.length
  const score = (a: number[]) => a.filter((x, i) => x === questions[i].answer).length

  const pick = (i: number, choice: number) => {
    if (i !== answers.length) return
    const all = [...answers, choice]
    setAnswers(all)
    if (all.length === questions.length)
      store.save('quiz_results', crypto.randomUUID(), { day, score: score(all), total: all.length, answers: all, taken_at: new Date().toISOString() })
  }

  if (!on) return (
    <div className="quiz-start">
      <p>{last ? <>Your last score was <b>{last.score} of {last.total}</b> on {nice(last.taken_at)}.</> : '5 questions. You see the answer and the reason after each one.'}</p>
      <button type="button" className="button" onClick={() => { setAnswers([]); setOn(true) }}>{last ? 'Take the quiz again' : 'Start the quiz'}</button>
    </div>
  )
  return (
    <div className="quiz">
      {questions.slice(0, answers.length + 1).map((q, i) => {
        const mine = answers[i]
        return (
          <fieldset key={i}>
            <legend>{i + 1}. {q.q}</legend>
            {q.options.map((o, k) => {
              const state = mine === undefined ? undefined : k + 1 === q.answer ? 'right' : k + 1 === mine ? 'wrong' : 'off'
              return <button type="button" key={k} className="option" data-state={state} disabled={mine !== undefined} onClick={() => pick(i, k + 1)}><span>{o}</span>{state === 'right' && <b>Correct answer</b>}{state === 'wrong' && <b>Your answer</b>}</button>
            })}
            <div role="status">{mine !== undefined && <p className="why"><b>{mine === q.answer ? 'Correct.' : 'Not quite.'}</b> {q.why}</p>}</div>
          </fieldset>
        )
      })}
      {finished && <div className="quiz-start"><p role="status">You scored <b>{score(answers)} of {questions.length}</b>.{score(answers) <= 3 && ' Read the lesson again on Sunday, and repeat the practice.'}</p><button type="button" className="button" onClick={() => setAnswers([])}>Try again</button></div>}
    </div>
  )
}
