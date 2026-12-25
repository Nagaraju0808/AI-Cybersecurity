import { expect, test } from 'vitest'
import commands from '../content/commands.json'
import projects from '../content/projects.json'
import { readCourse, readLesson, readSunday } from '../scripts/course-plugin.ts'

const c = readCourse()
test('240 days, 34 weeks and 8 months, in order and without gaps', () => {
  expect(c.days.map((d) => d.day)).toEqual(Array.from({ length: 240 }, (_, i) => i + 1))
  expect(c.weeks).toHaveLength(34)
  expect(c.months.map((m) => [m.first, m.last])).toEqual([[1, 30], [31, 58], [59, 93], [94, 121], [122, 149], [150, 184], [185, 212], [213, 240]])
  c.weeks.forEach((w, i) => expect(w.first).toBe(i ? c.weeks[i - 1].last + 1 : 1))
})
test('every full lesson has all its parts and a quiz with 5 questions', () => {
  for (const d of c.days.filter((x) => x.full)) expect(readLesson(`day-${String(d.day).padStart(3, '0')}.md`).quiz).toHaveLength(5)
})
test('every finished Sunday plan can be opened', () => {
  for (const w of c.sundays) expect(readSunday(`week-${String(w).padStart(2, '0')}.md`).week).toBe(w)
})
test('the Sunday extra is 3 hours', () => {
  for (const n of c.sundays) expect(readSunday(`week-${String(n).padStart(2, '0')}.md`).parts.reduce((a, p) => a + p.minutes, 0)).toBe(180)
})
test('commands and projects point to real days, with no repeats', () => {
  expect(new Set(commands.map((x) => x.command)).size).toBe(commands.length)
  for (const d of [...commands.map((x) => x.day), ...projects.flatMap((p) => p.days)]) expect(c.days[d - 1]).toBeTruthy()
})
