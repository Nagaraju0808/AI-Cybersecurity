// The shape of the learner's data. Used for saving, syncing and checking backup files.
type Check = (v: unknown) => boolean
const text = (max: number): Check => (v) => typeof v === 'string' && v.length <= max
const oneOf = (...o: string[]): Check => (v) => typeof v === 'string' && o.includes(v)
const int = (lo: number, hi: number): Check => (v) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi
const bool: Check = (v) => typeof v === 'boolean'
const maybe = (c: Check): Check => (v) => v === null || c(v)
const date: Check = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v))
const time: Check = (v) => typeof v === 'string' && !isNaN(Date.parse(v))
const url = (re: RegExp): Check => (v) => typeof v === 'string' && (v === '' || re.test(v))

export const JOB_STATUS = { saved: 'Saved', applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Not selected', closed: 'Closed' } as const
export const GITHUB = /^https:\/\/github\.com\//
export const WEB = /^https?:\/\//

export const SCHEMA = {
  settings: {
    name: text(80), start_date: maybe(date), theme: oneOf('system', 'light', 'dark'), status: oneOf('active', 'paused', 'stopped'),
    status_reason: text(500), status_since: maybe(date), resume_on: maybe(date), last_day: maybe(int(1, 240)), last_section: text(60),
  },
  day_progress: { day: int(1, 240), done: bool, done_at: maybe(time) },
  quiz_results: { day: int(1, 240), score: int(0, 50), total: int(1, 50), answers: Array.isArray as Check, taken_at: time },
  notes: { day: int(1, 240), body: text(100000), is_copy: bool },
  checklist_items: { done: bool },
  project_links: { url: url(GITHUB) },
  job_applications: {
    company: (v) => typeof v === 'string' && v.length >= 1 && v.length <= 200, role: text(200), link: url(WEB),
    applied_on: maybe(date), status: oneOf(...Object.keys(JOB_STATUS)), notes: text(5000),
  },
} satisfies Record<string, Record<string, Check>>

export type Table = keyof typeof SCHEMA
export const TABLES = Object.keys(SCHEMA) as Table[]

export interface Meta { id: string; updated_at: string; deleted: boolean }
export interface Rows {
  settings: { name: string; start_date: string | null; theme: 'system' | 'light' | 'dark'; status: 'active' | 'paused' | 'stopped'; status_reason: string; status_since: string | null; resume_on: string | null; last_day: number | null; last_section: string }
  day_progress: { day: number; done: boolean; done_at: string | null }
  quiz_results: { day: number; score: number; total: number; answers: number[]; taken_at: string }
  notes: { day: number; body: string; is_copy: boolean }
  checklist_items: { done: boolean }
  project_links: { url: string }
  job_applications: { company: string; role: string; link: string; applied_on: string | null; status: keyof typeof JOB_STATUS; notes: string }
}
export type Row<T extends Table = Table> = Rows[T] & Meta

export const DEFAULTS: { settings: Rows['settings'] } = {
  settings: { name: '', start_date: null, theme: 'system', status: 'active', status_reason: '', status_since: null, resume_on: null, last_day: null, last_section: '' },
}
