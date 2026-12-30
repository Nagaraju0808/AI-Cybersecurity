import { expect, test, vi } from 'vitest'
import { readCourse } from '../scripts/course-plugin.ts'
vi.mock('virtual:course', () => ({ default: readCourse() }))
const { allDone, leftIn } = await import('../src/lib/plan.ts')

const c = readCourse(), to = (n: number) => new Set(Array.from({ length: n }, (_, i) => i + 1))
test('every week lies inside one month', () => {
  for (const w of c.weeks) { const m = c.months[w.month - 1]; expect(w.first >= m.first && w.last <= m.last).toBe(true) }
})
test('a badge needs every day, in any order, and Undo takes it back', () => {
  const w = c.weeks[0], m = c.months[0]
  expect(leftIn(to(w.last - 1), w)).toBe(1)
  expect(allDone(to(w.last), w)).toBe(true)
  const gap = to(m.last); gap.delete(5)
  expect([allDone(gap, w), allDone(gap, m)]).toEqual([false, false])
  expect(c.weeks.filter((x) => allDone(gap, x))).toHaveLength(c.weeks.filter((x) => x.month === 1).length - 1)
  gap.add(5)
  expect([allDone(gap, w), allDone(gap, m)]).toEqual([true, true])
  expect(c.weeks.filter((x) => allDone(to(240), x))).toHaveLength(34)
})
