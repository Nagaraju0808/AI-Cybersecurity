import { useState } from 'react'
import course from 'virtual:course'
import { Tile } from '../components/art.tsx'
import { supabase } from '../lib/supabase.ts'

export function SignIn() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('password')) })
    setBusy(false)
    if (error) setError(error.code === 'invalid_credentials' ? 'The email or password is not correct. Check both and try again.' : error.status && error.status < 500 ? error.message : 'Could not reach the server. Check your internet and try again.')
  }
  return (
    <main className="signin" data-month="1">
      <div className="wall" aria-hidden="true">{course.months.map((m) => <figure key={m.month} data-month={m.month}><Tile month={m.month} /><figcaption>{m.title}</figcaption></figure>)}</div>
      <div className="signin-box">
      <h1>AI + Cybersecurity course</h1>
      <p>240 days, one lesson at a time. Sign in to see your progress on your phone and laptop.</p>
      <form onSubmit={submit}>
        <label className="field"><span>Email</span><input name="email" type="email" autoComplete="username" required /></label>
        <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="muted">There is no public sign-up. The course owner makes your account.</p>
      </div>
    </main>
  )
}
