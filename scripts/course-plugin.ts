// Reads content/ when the site is built. It checks every lesson and turns Markdown into HTML,
// so a mistake in a lesson stops the build instead of reaching the learner.
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { Marked } from 'marked'
import { parse } from 'yaml'
import type { Plugin } from 'vite'

const root = resolve(import.meta.dirname, '..', 'content')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const marked = new Marked({
  renderer: {
    code({ text, lang = '' }) {
      const [kind, ...rest] = lang.split(/\s+/)
      const info = rest.join(' ')
      const file = /file=(\S+)/.exec(info)?.[1].split('/').pop()
      const pre = `<pre tabindex="0"><code>${esc(text)}</code></pre>`
      if (kind === 'output')
        return `<figure class="code output"><figcaption>${info.includes('varies') ? 'Example output. Yours will be different' : 'Expected output'}</figcaption>${pre}</figure>`
      if (kind === 'bash' || kind === 'python') {
        const label = file ? `File: ${file}` : kind === 'bash' ? 'Command' : 'Python'
        return `<figure class="code"><figcaption>${label}<button type="button" data-copy>Copy</button></figcaption>${pre}</figure>`
      }
      return `<figure class="code plain">${pre}</figure>`
    },
  },
})
const html = (md: string) =>
  (marked.parse(md) as string).replace(/<table>/g, '<div class="table-scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>')

const SECTIONS: Record<string, string> = {
  Explanation: 'explanation', Commands: 'commands', Practice: 'practice',
  'Python practice': 'python', 'AI practice': 'python', 'Common errors': 'errors',
}

function read(path: string) {
  const [, head, body] = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(readFileSync(path, 'utf8')) ?? []
  if (!head) throw new Error(`${path}: the block between the --- lines is missing`)
  return { meta: parse(head), body }
}
/** Cuts Markdown at each "## " heading, but not inside code blocks. */
function cut(body: string) {
  const parts: { title: string; md: string }[] = []
  let code = false
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) code = !code
    if (!code && line.startsWith('## ')) parts.push({ title: line.slice(3).trim(), md: '' })
    else if (parts.length) parts[parts.length - 1].md += line + '\n'
  }
  return parts
}

export function readLesson(file: string) {
  const { meta, body } = read(resolve(root, 'days', file))
  const fail = (m: string) => { throw new Error(`content/days/${file}: ${m}`) }
  const parts = cut(body)
  for (const p of parts) if (!SECTIONS[p.title]) fail(`unknown section "${p.title}"`)
  for (const t of ['Explanation', 'Commands', 'Practice', 'Common errors']) if (!parts.some((p) => p.title === t)) fail(`section "${t}" is missing`)
  if (!meta.goal) fail('goal is missing')
  if (meta.quiz?.length !== 5) fail('the quiz needs 5 questions')
  for (const q of meta.quiz) if (!q.q || !q.why || q.options?.length < 3 || !(q.answer >= 1 && q.answer <= q.options.length)) fail(`check the question "${q.q}"`)
  return {
    goal: meta.goal as string,
    quiz: meta.quiz as { q: string; options: string[]; answer: number; why: string }[],
    sections: parts.map((p) => ({ id: SECTIONS[p.title], title: p.title, html: html(p.md) })),
  }
}
export function readSunday(file: string) {
  const { meta, body } = read(resolve(root, 'weeks', file))
  const parts = cut(body)
  return {
    week: meta.week as number, intro: meta.intro as string,
    parts: (meta.parts as { id: string; title: string; minutes: number }[]).map((p) => {
      const found = parts.find((x) => x.title === p.title)
      if (!found) throw new Error(`content/weeks/${file}: section "${p.title}" is missing`)
      return { ...p, html: html(found.md) }
    }),
  }
}
type D = { day: number; week: number; month: number; full: boolean; safety: boolean; learn: string; practise: string | null; result: string }
type R = { first: number; last: number; month: number }
export function readCourse(): { months: R[]; weeks: R[]; days: D[]; sundays: number[] } {
  const map = JSON.parse(readFileSync(resolve(root, 'roadmap.json'), 'utf8'))
  const days: D[] = readdirSync(resolve(root, 'days')).sort().map((f, i) => {
    const { meta: m } = read(resolve(root, 'days', f))
    if (m.day !== i + 1 || f !== `day-${String(m.day).padStart(3, '0')}.md`) throw new Error(`content/days/${f}: wrong day number`)
    const week = map.weeks.find((w: { first: number; last: number }) => m.day >= w.first && m.day <= w.last)
    if (week?.week !== m.week || week.month !== m.month) throw new Error(`content/days/${f}: wrong week or month`)
    return { day: m.day, week: m.week, month: m.month, full: m.status === 'full', safety: !!m.safety, learn: m.learn, practise: m.practise ?? null, result: m.result }
  })
  if (days.length !== 240) throw new Error(`Expected 240 days, found ${days.length}`)
  return { ...map, days, sundays: readdirSync(resolve(root, 'weeks')).map((f) => Number(/\d+/.exec(f)![0])) }
}

export function coursePlugin(): Plugin {
  return {
    name: 'course',
    resolveId: (id) => (/^virtual:(course|lesson-|sunday-)/.test(id) ? '\0' + id : undefined),
    load(id) {
      const js = (v: unknown) => `export default ${JSON.stringify(v)}`
      const pad = (n: string, l: number) => n.padStart(l, '0')
      if (id === '\0virtual:course') {
        const c = readCourse()
        const list = (kind: string, ns: number[]) => `{${ns.map((n) => `${n}:()=>import('virtual:${kind}-${n}')`).join(',')}}`
        return `export default ${JSON.stringify(c)};
export const lessons=${list('lesson', c.days.filter((d) => d.full).map((d) => d.day))};
export const sundays=${list('sunday', c.sundays)};`
      }
      const m = /^\0virtual:(lesson|sunday)-(\d+)$/.exec(id)
      if (m) return js(m[1] === 'lesson' ? readLesson(`day-${pad(m[2], 3)}.md`) : readSunday(`week-${pad(m[2], 2)}.md`))
    },
    configureServer(server) {
      server.watcher.add(root)
      server.watcher.on('change', (p) => { if (p.startsWith(root)) { server.moduleGraph.invalidateAll(); server.ws.send({ type: 'full-reload' }) } })
    },
  }
}
