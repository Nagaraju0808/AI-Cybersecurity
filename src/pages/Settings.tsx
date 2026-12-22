import { useRef, useState } from 'react'
import { Dialog, resume, StopButton } from '../components/ui.tsx'
import { nice } from '../lib/plan.ts'
import { checkBackup, type Backup } from '../lib/store.ts'
import { saveSetting, settings, useSession, useStore } from '../lib/session.tsx'
import { supabase } from '../lib/supabase.ts'

const count = (b: Backup) => {
  const n = (x: number, one: string, many = one + 's') => `${x} ${x === 1 ? one : many}`
  return [n(b.data.day_progress.filter((d) => d.done).length, 'completed day'), n(b.data.notes.filter((x) => String(x.body).trim()).length, 'note'), n(b.data.quiz_results.length, 'quiz result'), n(b.data.job_applications.length, 'job application')].join(', ')
}

export function SettingsPage() {
  const store = useStore()
  const { user, signOut } = useSession()
  const s = settings(store)
  const file = useRef<HTMLInputElement>(null)
  const [found, setFound] = useState<Backup | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [left, setLeft] = useState(0)
  const [pass, setPass] = useState<{ ok: boolean; text: string } | null>(null)

  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(store.backup(), null, 2)], { type: 'application/json' }))
    a.download = `course-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const open = async (f?: File) => {
    if (file.current) file.current.value = ''
    if (!f) return
    setMsg(null)
    try { setFound(checkBackup(await f.text())) } catch (e) { setMsg({ ok: false, text: `${(e as Error).message} Nothing was changed.` }) }
  }
  const change = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const { error } = await supabase.auth.updateUser({ password: String(new FormData(form).get('new')) })
    setPass(error ? { ok: false, text: error.message } : { ok: true, text: 'Your password is changed.' })
    if (!error) form.reset()
  }
  return (
    <div className="page settings">
      <h1>Settings</h1>
      <Section title="You" about="Your name appears on the Home page. Changes save by themselves.">
        <label className="field"><span>Name</span><input maxLength={80} value={s.name} onChange={(e) => saveSetting(store, 'main', { name: e.target.value })} /></label>
        <label className="field"><span>Start date</span><input type="date" value={s.startDate ?? ''} onChange={(e) => saveSetting(store, 'main', { start_date: e.target.value || null })} /></label>
      </Section>
      <Section title="Light or dark" about="“Same as device” follows your phone or laptop.">
        <fieldset className="segments"><legend className="sr">Light or dark</legend>
          {([['system', 'Same as device'], ['light', 'Light'], ['dark', 'Dark']] as const).map(([v, t]) => <label key={v}><input type="radio" name="theme" checked={s.theme === v} onChange={() => saveSetting(store, 'main', { theme: v })} /><span>{t}</span></label>)}
        </fieldset>
      </Section>
      <Section title="Stop or take a break" about="For any reason, for as long as you like. Your progress stays saved.">
        {s.status === 'active' ? <><p>You are studying now: 2 hours a day, and 5 hours on Sunday.</p><StopButton /></>
          : <><p>{s.status === 'paused' ? 'You are on a break' : 'The course is stopped'}{s.since && ` since ${nice(s.since)}`}.</p><button type="button" className="button primary" onClick={() => resume(store)}>Start again</button></>}
      </Section>
      <Section title="Backup and restore" about="A backup is one file with all your progress, notes, quiz scores and applications. Keep one every month.">
        <div className="actions"><button type="button" className="button" onClick={download}>Download backup</button><button type="button" className="button" onClick={() => file.current!.click()}>Restore from a file</button></div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void open(e.target.files?.[0])} />
        {msg && <p className={msg.ok ? 'good' : 'error'} role="status">{msg.text}</p>}
      </Section>
      <Section title="Password" about="Use at least 12 characters, and do not use the same password on another site.">
        <form onSubmit={change}><input type="text" hidden autoComplete="username" value={user!.email} readOnly />
          <label className="field"><span>New password</span><input name="new" type="password" minLength={12} required autoComplete="new-password" /></label>
          <button className="button">Change password</button>{pass && <p className={pass.ok ? 'good' : 'error'} role="status">{pass.text}</p>}</form>
      </Section>
      <Section title="Sign out" about={`You are signed in as ${user!.email}.`}>
        <p>This removes your data from this browser only. It stays saved online.</p>
        <button type="button" className="button" onClick={async () => setLeft(await signOut())}>Sign out</button>
      </Section>
      {found && (
        <Dialog title="Replace your data?" onClose={() => setFound(null)}>
          <p>The backup from {nice(found.exported_at)} has {count(found)}.</p>
          <p>You now have {count(store.backup())}. The backup will replace all of it, on every device.</p>
          <div className="actions"><button type="button" className="button danger" onClick={() => { store.restore(found); setFound(null); setMsg({ ok: true, text: 'The backup is restored.' }) }}>Replace my data</button><button type="button" className="button" onClick={download}>Download what I have now</button><button type="button" className="button" onClick={() => setFound(null)}>Cancel</button></div>
        </Dialog>
      )}
      {left > 0 && (
        <Dialog title="Some work is not saved online" onClose={() => setLeft(0)}>
          <p>{left} {left === 1 ? 'change is' : 'changes are'} saved only in this browser. If you sign out now, you lose {left === 1 ? 'it' : 'them'}.</p>
          <div className="actions"><button type="button" className="button primary" onClick={() => setLeft(0)}>Stay signed in</button><button type="button" className="button danger" onClick={() => void signOut(true)}>Sign out and lose the changes</button></div>
        </Dialog>
      )}
    </div>
  )
}

function Section({ title, about, children }: { title: string; about: string; children: React.ReactNode }) {
  return <section className="setting"><div><h2>{title}</h2><p className="muted">{about}</p></div><div className="panel">{children}</div></section>
}
