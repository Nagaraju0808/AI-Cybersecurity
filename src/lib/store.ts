// Saves everything in the browser first, then copies it to Supabase.
//
// Each row remembers "rev", the version it last saw on the server. When a row is sent, the server
// accepts it only if that version is still the newest. If another device changed the row first,
// merge() decides what happens. Notes and job applications keep both copies; for the rest, the
// newest change wins.
import type { SupabaseClient } from '@supabase/supabase-js'
import { SCHEMA, TABLES, type Row, type Rows, type Table } from './schema.ts'

interface Rec { row: Row; rev: number | null; dirty: boolean }
type AnyRow = Row & Record<string, unknown>
export type SyncState = 'saved' | 'saving' | 'offline' | 'error'
export interface Backup { app: 'ai-cybersecurity-course'; version: 1; exported_at: string; data: Record<Table, Record<string, unknown>[]> }

const PREFIX = 'course1'
const PAGE = 500
const now = () => new Date().toISOString()
const newId = () => crypto.randomUUID()
const isNetwork = (e: { message?: string; code?: string }, status: number) => status === 0 || status >= 500 || /fetch|network|timeout/i.test(e.message ?? '')

export class Store {
  state: SyncState = 'saving'
  message = ''
  storageFull = false
  checked = false // true after the first successful sync
  private recs = new Map<string, Rec>()
  private version = 0
  private listeners = new Set<() => void>()
  private timer: ReturnType<typeof setTimeout> | undefined
  private running: Promise<void> | null = null
  private again = false
  private closed = false

  constructor(readonly userId: string, private db: SupabaseClient, private disk: Storage = localStorage) {
    const start = this.key('')
    for (let i = 0; i < disk.length; i++) {
      const k = disk.key(i)!
      if (k.startsWith(start) && k !== this.cursorKey) this.recs.set(k.slice(start.length), JSON.parse(disk.getItem(k)!))
    }
  }

  // ---- reading ----
  subscribe = (f: () => void) => { this.listeners.add(f); return () => { this.listeners.delete(f) } }
  getVersion = () => this.version
  get pending() { return [...this.recs.values()].filter((r) => r.dirty).length }
  get<T extends Table>(table: T, id: string): Row<T> | undefined {
    const r = this.recs.get(`${table}/${id}`)
    return r && !r.row.deleted ? (r.row as unknown as Row<T>) : undefined
  }
  all<T extends Table>(table: T): Row<T>[] {
    return this.entries(table).filter(([, r]) => !r.row.deleted).map(([, r]) => r.row as unknown as Row<T>)
  }

  // ---- writing ----
  save<T extends Table>(table: T, id: string, patch: Partial<Rows[T]> & { deleted?: boolean }, defaults?: Partial<Rows[T]>) {
    const old = this.recs.get(`${table}/${id}`)
    const base = { ...defaults, ...(old && !old.row.deleted ? old.row : {}) }
    this.put(table, { ...base, ...patch, id, deleted: patch.deleted ?? false, updated_at: now() } as unknown as Row, old?.rev ?? null, true)
    this.changed()
    this.soon()
  }
  remove(table: Table, id: string) {
    const old = this.recs.get(`${table}/${id}`)
    if (old) { this.put(table, { ...old.row, deleted: true, updated_at: now() }, old.rev, true); this.changed(); this.soon() }
  }

  // ---- backup ----
  backup(): Backup {
    const data = {} as Backup['data']
    for (const t of TABLES) data[t] = this.all(t).map((r) => ({ id: r.id, ...pick(t, r as AnyRow) })).sort((a, b) => (a.id < b.id ? -1 : 1))
    return { app: 'ai-cybersecurity-course', version: 1, exported_at: now(), data }
  }
  restore(b: Backup) {
    for (const t of TABLES) {
      const keep = new Set(b.data[t].map((r) => r.id))
      for (const [, r] of this.entries(t)) if (!keep.has(r.row.id) && !r.row.deleted) this.put(t, { ...r.row, deleted: true, updated_at: now() }, r.rev, true)
      for (const r of b.data[t]) this.put(t, { ...r, deleted: false, updated_at: now() } as Row, this.recs.get(`${t}/${r.id}`)?.rev ?? null, true)
    }
    this.changed()
    this.soon()
  }

  // ---- syncing ----
  soon(ms = 1200) { if (this.closed) return; clearTimeout(this.timer); this.timer = setTimeout(() => void this.sync(), ms) }
  sync(): Promise<void> {
    if (this.closed) return Promise.resolve()
    if (this.running) { this.again = true; return this.running }
    this.running = this.run().finally(() => { this.running = null; if (this.again) { this.again = false; this.soon(200) } })
    return this.running
  }
  private async run() {
    this.set('saving')
    try {
      this.message = ''
      await this.pull()
      this.checked = true
      for (const t of TABLES) for (const [, r] of this.entries(t)) if (r.dirty) await this.push(t, r)
      this.set(this.message ? 'error' : 'saved', this.message)
    } catch (e) {
      const err = e as { offline?: boolean; message?: string }
      this.set(err.offline ? 'offline' : 'error', err.offline ? '' : err.message ?? 'Unknown problem')
    }
  }
  private async pull() {
    const since = this.disk.getItem(this.cursorKey)
    // Look back two minutes, so a change that was being saved during the last pull is not missed.
    const from = since ? new Date(Date.parse(since) - 120_000).toISOString() : '1970-01-01T00:00:00Z'
    let newest = since ?? ''
    await Promise.all(TABLES.map(async (t) => {
      for (let page = 0; ; page++) {
        const { data, error, status } = await this.db.from(t).select('*').gte('server_at', from).order('server_at').order('id').range(page * PAGE, page * PAGE + PAGE - 1)
        if (error) throw this.problem(error, status)
        for (const row of data) { this.receive(t, row); if (row.server_at > newest) newest = row.server_at }
        if (data.length < PAGE) break
      }
    }))
    if (newest) this.write(this.cursorKey, newest)
    this.changed()
  }
  private receive(t: Table, remote: AnyRow & { rev: number }) {
    const local = this.recs.get(`${t}/${remote.id}`)
    if (local?.rev != null && local.rev >= remote.rev) return
    if (!local?.dirty) this.put(t, clean(t, remote), remote.rev, false)
    else this.merge(t, local, remote)
  }
  private merge(t: Table, local: Rec, remote: AnyRow & { rev: number }) {
    const mine = local.row as AnyRow
    const takeRemote = () => this.put(t, clean(t, remote), remote.rev, false)
    const keepMine = () => this.put(t, mine, remote.rev, true)
    if (t === 'notes' || t === 'job_applications') {
      const empty = (r: AnyRow) => r.deleted || (t === 'notes' && !String(r.body).trim())
      if (same(t, mine, remote)) return takeRemote()
      if (empty(remote)) return keepMine()
      if (empty(mine)) return takeRemote()
      const copy = { ...clean(t, remote), id: `${mine.id.split('~')[0]}~${newId()}`, updated_at: now() } as AnyRow
      if (t === 'notes') copy.is_copy = true
      else copy.company = `${String(copy.company).slice(0, 170)} (copy from other device)`
      this.put(t, copy, null, true)
      return keepMine()
    }
    return Date.parse(mine.updated_at) > Date.parse(remote.updated_at) ? keepMine() : takeRemote()
  }
  private async push(t: Table, sent: Rec) {
    const values = { ...pick(t, sent.row as AnyRow), deleted: sent.row.deleted, updated_at: sent.row.updated_at }
    const id = sent.row.id
    const table = this.db.from(t)
    const { data, error, status } = sent.rev == null
      ? await table.insert({ ...values, id }).select()
      : await table.update(values).eq('id', id).eq('rev', sent.rev).select()
    if (error && error.code !== '23505') {
      const p = this.problem(error, status)
      if (p.offline || status === 401) throw p
      this.message = `One item could not be saved online: ${p.message}` // keep going with the others
      return
    }
    const key = `${t}/${id}`
    if (data?.length) {
      const latest = this.recs.get(key)!
      // If the learner typed more while this was being sent, keep the newer text and send it next.
      if (latest.row === sent.row) this.put(t, latest.row, data[0].rev, false)
      else { this.put(t, latest.row, data[0].rev, true); this.again = true }
      return
    }
    // The server has a different version.
    const found = await this.db.from(t).select('*').eq('id', id)
    if (found.error) throw this.problem(found.error, found.status)
    const latest = this.recs.get(key)!
    if (found.data.length) this.merge(t, latest, found.data[0])
    else this.put(t, latest.row, null, true)
    this.again = true
    this.changed()
  }

  // ---- lifecycle ----
  /** Notices changes made in another tab of the same browser. */
  onStorage = (e: StorageEvent) => {
    const start = this.key('')
    if (!e.key?.startsWith(start) || e.key === this.cursorKey) return
    const k = e.key.slice(start.length)
    if (e.newValue) this.recs.set(k, JSON.parse(e.newValue)); else this.recs.delete(k)
    this.changed()
  }
  close() { this.closed = true; clearTimeout(this.timer) }
  /** Removes this user's data from this browser. The copy in Supabase stays. */
  forget() {
    this.close()
    const mine: string[] = []
    for (let i = 0; i < this.disk.length; i++) { const k = this.disk.key(i)!; if (k.startsWith(this.key(''))) mine.push(k) }
    mine.forEach((k) => this.disk.removeItem(k))
  }

  // ---- helpers ----
  private key(k: string) { return `${PREFIX}/${this.userId}/${k}` }
  private get cursorKey() { return this.key('cursor') }
  private entries(t: Table) { return [...this.recs].filter(([k]) => k.startsWith(t + '/')) }
  private put(t: Table, row: Row, rev: number | null, dirty: boolean) {
    const rec = { row, rev, dirty }
    this.recs.set(`${t}/${row.id}`, rec)
    this.write(this.key(`${t}/${row.id}`), JSON.stringify(rec))
  }
  private write(k: string, v: string) {
    try { this.disk.setItem(k, v); this.storageFull = false } catch { this.storageFull = true }
  }
  private problem(e: { message?: string; code?: string }, status: number) {
    return Object.assign(new Error(e.message ?? 'Unknown problem'), { offline: isNetwork(e, status) })
  }
  private set(s: SyncState, message = this.message) { this.state = s; this.message = message; this.changed() }
  private changed() { this.version++; this.listeners.forEach((f) => f()) }
}

function pick(t: Table, r: Record<string, unknown>) { return Object.fromEntries(Object.keys(SCHEMA[t]).map((c) => [c, r[c]])) }
function clean(t: Table, r: AnyRow) { return { id: r.id, ...pick(t, r), deleted: r.deleted, updated_at: r.updated_at } as Row }
function same(t: Table, a: AnyRow, b: AnyRow) { return a.deleted === b.deleted && JSON.stringify(pick(t, a)) === JSON.stringify(pick(t, b)) }

/** Checks a backup file. Returns the backup, or throws with a plain reason. */
export function checkBackup(raw: string): Backup {
  let b: Backup
  try { b = JSON.parse(raw) } catch { throw new Error('This is not a backup file. It could not be read.') }
  if (b?.app !== 'ai-cybersecurity-course' || !b.data) throw new Error('This file is not a backup from this website.')
  if (b.version !== 1) throw new Error('This backup is from a different version of the website.')
  for (const t of TABLES) {
    if (!Array.isArray(b.data[t])) throw new Error(`The backup is damaged: “${t}” is missing.`)
    const ids = new Set<unknown>()
    b.data[t] = b.data[t].map((r) => {
      const bad = typeof r?.id !== 'string' || !r.id || r.id.length > 100 || ids.has(r.id) || Object.entries(SCHEMA[t]).some(([c, ok]) => !(ok as (v: unknown) => boolean)(r[c]))
      if (bad) throw new Error(`The backup is damaged: one row in “${t}” is not correct.`)
      ids.add(r.id)
      return { id: r.id, ...pick(t, r) }
    })
  }
  return b
}
