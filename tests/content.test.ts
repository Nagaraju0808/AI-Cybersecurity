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
test('Days 1 to 7 are full lessons and have every part', () => {
  const full = c.days.filter((d) => d.full).map((d) => d.day)
  expect(full).toEqual([1, 2, 3, 4, 5, 6, 7])
  for (const n of full) expect(readLesson(`day-${String(n).padStart(3, '0')}.md`).quiz).toHaveLength(5)
})
test('the Sunday extra is 3 hours', () => {
  for (const n of c.sundays) expect(readSunday(`week-${String(n).padStart(2, '0')}.md`).parts.reduce((a, p) => a + p.minutes, 0)).toBe(180)
})
test('commands and projects point to real days, with no repeats', () => {
  expect(new Set(commands.map((x) => x.command)).size).toBe(commands.length)
  for (const d of [...commands.map((x) => x.day), ...projects.flatMap((p) => p.days)]) expect(c.days[d - 1]).toBeTruthy()
})
