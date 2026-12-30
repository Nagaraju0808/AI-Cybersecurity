// Reads content/ when the site is built. It checks every lesson and turns Markdown into HTML,
// so a mistake in a lesson stops the build instead of reaching the learner.
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { Marked } from 'marked'
import { parse } from 'yaml'
import type { Plugin } from 'vite'

const root = resolve(import.meta.dirname, '..', 'content')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const LABELS: Record<string, string> = {
  bash: 'Command', python: 'Python', sql: 'SQL', html: 'HTML', js: 'JavaScript', json: 'JSON', yaml: 'YAML', http: 'Request',
  powershell: 'Windows PowerShell', prompt: 'Prompt', template: 'Template to copy',
}
const marked = new Marked({
  renderer: {
    code({ text, lang = '' }) {
      const [kind, ...rest] = lang.split(/\s+/)
      const info = rest.join(' ')
      // ```diagram 010 : the first line is the caption, the next lines describe the picture for a screen reader.
      if (kind === 'diagram') {
        const [caption, ...more] = text.split('\n')
        const svg = (end: string) => readFileSync(resolve(root, 'diagrams', `${info}${end}.svg`), 'utf8').trim()
        return `<figure class="diagram" role="group" aria-label="${esc(caption)}"><div class="wide">${svg('')}</div><div class="small">${svg('-small')}</div><p class="sr">${esc(more.join(' '))}</p><figcaption>${esc(caption)}</figcaption></figure>`
      }
      const file = /file=(\S+)/.exec(info)?.[1].split('/').pop()
      const pre = `<pre tabindex="0"><code>${esc(text)}</code></pre>`
      if (kind === 'output')
        return `<figure class="code output"><figcaption>${info.includes('varies') ? 'Example output. Yours will be different' : 'Expected output'}</figcaption>${pre}</figure>`
      if (LABELS[kind] || file) {
        const label = file ? `File: ${file}` : LABELS[kind]
        return `<figure class="code"><figcaption>${label}<button type="button" data-copy>Copy</button></figcaption>${pre}</figure>`
      }
      return `<figure class="code plain">${pre}</figure>`
    },
  },
})
const html = (md: string) =>
  (marked.parse(md) as string).replace(/<table>/g, '<div class="table-scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>')

const SECTIONS: Record<string, string> = {
  Explanation: 'explanation', Commands: 'commands', Examples: 'commands', Practice: 'practice',
  'Python practice': 'python', 'AI practice': 'python', 'Common errors': 'errors',
}

function read(path: string) {
  const [, head, body] = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(readFileSync(path, 'utf8')) ?? []
  if (!head) throw new Error(`${path}: the block between the --- lines is missing`)
  return { meta: parse(head), body }
}
/** An output block that holds nothing, only question marks or one word in capitals: the writer has not pasted the output yet. */
const UNFINISHED = /^```output[^\n]*\n\s*(?:\?+|[A-Z_]{4,})?\s*\n?```$/m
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
  if (UNFINISHED.test(body)) fail('an output block still has a placeholder in it. Run the command and paste the real output')
  const parts = cut(body)
  for (const p of parts) if (!SECTIONS[p.title]) fail(`unknown section "${p.title}"`)
  for (const t of ['Explanation', 'Commands', 'Practice', 'Common errors'])
    if (!parts.some((p) => SECTIONS[p.title] === SECTIONS[t])) fail(`section "${t}" is missing`)
  if (new Set(parts.map((p) => SECTIONS[p.title])).size !== parts.length) fail('the same section is there twice')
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
  if (UNFINISHED.test(body)) throw new Error(`content/weeks/${file}: an output block still has a placeholder in it`)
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
  return { ...map, days, sundays: readdirSync(resolve(root, 'weeks')).filter((f) => /^status: full$/m.test(readFileSync(resolve(root, 'weeks', f), 'utf8'))).map((f) => Number(/\d+/.exec(f)![0])) }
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
