import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { DEFAULTS, type Rows } from './schema.ts'
import { Store } from './store.ts'
import { supabase } from './supabase.ts'

interface User { id: string; email: string }
interface Session { user: User | null; loading: boolean; store: Store | null; signOut: (force?: boolean) => Promise<number> }
const Ctx = createContext<Session>(null!)
const WHO = 'course-user'

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const keep = (u: { id: string; email?: string } | null | undefined) => {
      const next = u ? { id: u.id, email: u.email ?? '' } : null
      if (next) localStorage.setItem(WHO, JSON.stringify(next))
      setUser((old) => (old?.id === next?.id ? old : next))
      setLoading(false)
    }
    supabase.auth.getSession().then(({ data, error }) => {
      // Without internet the sign-in cannot be renewed. Open the copy saved in this browser instead.
      const saved = localStorage.getItem(WHO)
      if (!data.session && saved && (error || !navigator.onLine)) keep(JSON.parse(saved))
      else keep(data.session?.user)
    })
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') { localStorage.removeItem(WHO); keep(null) } else if (session) keep(session.user)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const store = useMemo(() => (user ? new Store(user.id, supabase) : null), [user])
  useEffect(() => {
    if (!store) return
    const go = () => { if (document.visibilityState === 'visible') void store.sync() }
    void store.sync()
    const timer = setInterval(go, 60_000)
    window.addEventListener('online', go)
    window.addEventListener('focus', go)
    document.addEventListener('visibilitychange', go)
    window.addEventListener('storage', store.onStorage)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', go)
      window.removeEventListener('focus', go)
      document.removeEventListener('visibilitychange', go)
      window.removeEventListener('storage', store.onStorage)
      store.close()
    }
  }, [store])

  /** Returns how many changes are not saved online yet. Signs out only when that is 0, or when forced. */
  const signOut = async (force = false) => {
    if (!store) return 0
    await store.sync()
    if (store.pending && !force) return store.pending
    store.forget()
    localStorage.removeItem(WHO)
    await supabase.auth.signOut({ scope: 'local' })
    setUser(null)
    return 0
  }
  return <Ctx.Provider value={{ user, loading, store, signOut }}>{children}</Ctx.Provider>
}

export const useSession = () => useContext(Ctx)

/** The learner's data. The screen updates whenever it changes. */
export function useStore(): Store {
  const { store } = useContext(Ctx)
  useSyncExternalStore(store!.subscribe, store!.getVersion)
  return store!
}

// Settings live in three rows, so a change on the phone does not undo a different change on the laptop.
type S = Rows['settings']
export function settings(store: Store) {
  const row = (id: string) => ({ ...DEFAULTS.settings, ...store.get('settings', id) })
  const main = row('main'), status = row('status'), place = row('place')
  return {
    name: main.name, startDate: main.start_date, theme: main.theme,
    status: status.status, reason: status.status_reason, since: status.status_since, resumeOn: status.resume_on,
    lastDay: place.last_day, lastSection: place.last_section,
  }
}
export const saveSetting = (store: Store, id: 'main' | 'status' | 'place', patch: Partial<S>) => store.save('settings', id, patch, DEFAULTS.settings)
