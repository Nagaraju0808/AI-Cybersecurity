import { beforeEach, expect, test } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { checkBackup, Store } from '../src/lib/store.ts'

// A small stand-in for the Supabase table API, with the same rev rules as the database trigger.
class FakeServer {
  rows = new Map<string, any>()
  online = true
  clock = Date.now()
  loseReply = false
  from(t: string) {
    const srv = this
    const f: [string, any][] = []
    let op = 'select', body: any, from = 0, to = 1e9
    const q: any = {
      select: () => q, order: () => q, gte: (_: string, v: string) => { f.push(['>=', v]); return q },
      eq: (c: string, v: any) => { f.push([c, v]); return q }, range: (a: number, b: number) => { from = a; to = b; return q },
      insert: (v: any) => { op = 'insert'; body = v; return q }, update: (v: any) => { op = 'update'; body = v; return q },
      then: (ok: any) => Promise.resolve(run()).then(ok),
    }
    function run() {
      if (!srv.online) return { data: null, error: { message: 'Failed to fetch' }, status: 0 }
      const at = new Date((srv.clock += 1000)).toISOString()
      let data: any[]
      if (op === 'insert') {
        if (srv.rows.has(`${t}/${body.id}`)) return { data: null, error: { code: '23505', message: 'duplicate' }, status: 409 }
        const r = { ...body, rev: 1, server_at: at }; srv.rows.set(`${t}/${body.id}`, r); data = [r]
      } else {
        data = [...srv.rows].filter(([k]) => k.startsWith(t + '/')).map(([, r]) => r).filter((r) => f.every(([c, v]) => (c === '>=' ? Date.parse(r.server_at) >= Date.parse(v) : r[c] === v)))
        if (op === 'update') data = data.map((r) => { const x = { ...r, ...body, rev: r.rev + 1, server_at: at }; srv.rows.set(`${t}/${r.id}`, x); return x })
      }
      if (op !== 'select' && srv.loseReply) { srv.loseReply = false; return { data: null, error: { message: 'Failed to fetch' }, status: 0 } }
      return { data: structuredClone(data.slice(from, to + 1)), error: null, status: 200 }
    }
    return q
  }
}
class Disk implements Storage {
  m = new Map<string, string>()
  get length() { return this.m.size }
  key(i: number) { return [...this.m.keys()][i] ?? null }
  getItem(k: string) { return this.m.get(k) ?? null }
  setItem(k: string, v: string) { this.m.set(k, v) }
  removeItem(k: string) { this.m.delete(k) }
  clear() { this.m.clear() }
}
let srv: FakeServer
const device = (disk = new Disk(), user = 'u1') => new Store(user, srv as unknown as SupabaseClient, disk)
const note = (s: Store, body: string) => s.save('notes', 'day-1', { day: 1, body, is_copy: false })
const settle = async (...s: Store[]) => { for (let i = 0; i < 3; i++) for (const x of s) await x.sync() }
const tick = () => new Promise((r) => setTimeout(r, 5))
beforeEach(() => { srv = new FakeServer() })

test('a day marked done on the laptop is done on the phone, and undo works', async () => {
  const laptop = device(), phone = device()
  laptop.save('day_progress', 'day-1', { day: 1, done: true, done_at: new Date().toISOString() })
  await settle(laptop, phone)
  expect(phone.get('day_progress', 'day-1')?.done).toBe(true)
  await tick()
  phone.save('day_progress', 'day-1', { day: 1, done: false, done_at: null })
  await settle(phone, laptop)
  expect(laptop.get('day_progress', 'day-1')?.done).toBe(false)
})
test('notes survive a lost connection and a reload', async () => {
  const disk = new Disk(), a = device(disk)
  srv.online = false
  note(a, 'written offline'); await a.sync()
  expect(a.state).toBe('offline')
  const b = device(disk)
  expect(b.get('notes', 'day-1')?.body).toBe('written offline')
  srv.online = true; await settle(b)
  expect(b.pending).toBe(0)
  const phone = device(); await phone.sync()
  expect(phone.get('notes', 'day-1')?.body).toBe('written offline')
})
test('the same note changed on two devices keeps both versions', async () => {
  const a = device(), b = device()
  note(a, 'start'); await settle(a, b)
  srv.online = false; note(a, 'from laptop'); note(b, 'from phone')
  srv.online = true; await settle(a, b, a, b)
  for (const s of [a, b]) expect(s.all('notes').map((n) => n.body).sort()).toEqual(['from laptop', 'from phone'])
})
test('a note first written on two devices keeps both versions', async () => {
  const a = device(), b = device()
  note(a, 'one'); note(b, 'two'); await settle(a, b, a)
  expect(a.all('notes').map((n) => n.body).sort()).toEqual(['one', 'two'])
})
test('a lost reply does not make a false copy', async () => {
  const a = device()
  srv.loseReply = true; note(a, 'hello'); await settle(a)
  expect(a.all('notes')).toHaveLength(1); expect(a.pending).toBe(0)
  srv.loseReply = true; note(a, 'hello 2'); await settle(a)
  expect(a.all('notes').map((n) => n.body)).toEqual(['hello 2']); expect(a.pending).toBe(0)
})
test('typing while a save is in progress keeps the newest text', async () => {
  const a = device()
  note(a, 'h'); const p = a.sync(); note(a, 'hello'); await p; await settle(a)
  expect(a.get('notes', 'day-1')?.body).toBe('hello')
  expect(srv.rows.get('notes/day-1').body).toBe('hello')
})
test('a job edited on one device and deleted on another is not lost', async () => {
  const a = device(), b = device()
  const job = { company: 'X', role: '', link: '', applied_on: null, status: 'saved' as const, notes: '' }
  a.save('job_applications', 'j', job); await settle(a, b)
  a.save('job_applications', 'j', { ...job, notes: 'interview Monday' }); b.remove('job_applications', 'j')
  await settle(a, b, a)
  expect(a.all('job_applications')).toHaveLength(1); expect(b.all('job_applications')[0].notes).toBe('interview Monday')
})
test('backup and restore return the same data, also on other devices', async () => {
  const a = device(), b = device()
  note(a, 'keep me'); a.save('quiz_results', 'q', { day: 1, score: 4, total: 5, answers: [1, 2, 3, 4, 1], taken_at: new Date().toISOString() })
  await settle(a)
  const file = JSON.stringify(a.backup())
  note(a, 'changed'); a.save('checklist_items', 'x', { done: true }); a.remove('quiz_results', 'q'); await settle(a, b)
  a.restore(checkBackup(file)); await settle(a, b)
  expect(a.backup().data).toEqual(JSON.parse(file).data)
  expect(b.backup().data).toEqual(JSON.parse(file).data)
})
test('damaged or foreign backup files are refused', () => {
  expect(() => checkBackup('hello')).toThrow('could not be read')
  expect(() => checkBackup('{"a":1}')).toThrow('not a backup')
  const good = device().backup()
  expect(() => checkBackup(JSON.stringify({ ...good, data: { ...good.data, notes: [{ id: 'n', day: 999, body: 'x', is_copy: false }] } }))).toThrow('damaged')
  expect(() => checkBackup(JSON.stringify({ ...good, data: { ...good.data, project_links: [{ id: 'p1', url: 'javascript:alert(1)' }] } }))).toThrow('damaged')
})
test('two people on one browser do not see each other, and forget() removes only one', () => {
  const disk = new Disk(), a = device(disk, 'a'), b = device(disk, 'b')
  note(a, 'private')
  expect(device(disk, 'b').all('notes')).toHaveLength(0)
  note(b, 'mine'); a.forget()
  expect(device(disk, 'a').all('notes')).toHaveLength(0); expect(device(disk, 'b').all('notes')).toHaveLength(1)
})
