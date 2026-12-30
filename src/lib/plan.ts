import course from 'virtual:course'
import type { Store } from './store.ts'

export const TOTAL = course.days.length
export const HOURS = [5, 2, 2, 2, 2, 2, 2] // Sunday first
export const WEEK_HOURS = HOURS.reduce((a, b) => a + b)
export const SAFETY = 'Test only your own VM, localhost or a training site that allows it. Never test college, company or other people’s systems without written permission.'

export const day = (n: number) => course.days[n - 1]
export const weekOf = (n: number) => course.weeks[day(n).week - 1]
export const monthOf = (n: number) => course.months[day(n).month - 1]
export const daysIn = (r: { first: number; last: number }) => course.days.slice(r.first - 1, r.last)

export const doneDays = (s: Store) => new Set(s.all('day_progress').filter((p) => p.done).map((p) => p.day))
export const nextDay = (done: Set<number>) => course.days.find((d) => !done.has(d.day))?.day ?? null
/** How many days of a week or month are still open. A badge is earned when it reaches 0, and Undo takes it back. */
export const leftIn = (done: Set<number>, r: { first: number; last: number }) => daysIn(r).filter((d) => !done.has(d.day)).length
export const allDone = (done: Set<number>, r: { first: number; last: number }) => leftIn(done, r) === 0
export const dayWord = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`
export const lastQuiz = (s: Store, n?: number) =>
  s.all('quiz_results').filter((q) => n === undefined || q.day === n).sort((a, b) => b.taken_at.localeCompare(a.taken_at))[0]

export function setDone(s: Store, n: number, done: boolean) {
  s.save('day_progress', `day-${n}`, { day: n, done, done_at: done ? new Date().toISOString() : null })
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (s: string) => new Date(`${s}T00:00:00`)
export const nice = (d: Date | string, year = true) =>
  (typeof d === 'string' ? (d.length === 10 ? fromIso(d) : new Date(d)) : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }) })
export function finishDate(left: number, start: string | null, today = new Date()) {
  const from = start && fromIso(start) > today ? fromIso(start) : new Date(today)
  from.setDate(from.getDate() + Math.max(left - 1, 0))
  return from
}
/** Minutes for each part of a normal 2-hour day. */
export const minutes = (hasPython: boolean): Record<string, number> =>
  hasPython ? { explanation: 25, practice: 55, python: 20, quiz: 10, notes: 10 } : { explanation: 30, practice: 60, quiz: 10, notes: 10 }
