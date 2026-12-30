import course from 'virtual:course'
import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, Link } from 'react-router-dom'
import { Icon } from './components/art.tsx'
import { day, doneDays, nextDay, TOTAL } from './lib/plan.ts'
import { settings, useSession, useStore } from './lib/session.tsx'
import { Help } from './pages/Help.tsx'
import { Home } from './pages/Home.tsx'
import { Jobs } from './pages/Jobs.tsx'
import { LessonPage } from './pages/Lesson.tsx'
import { Notes } from './pages/Notes.tsx'
import { Projects } from './pages/Projects.tsx'
import { Resources } from './pages/Resources.tsx'
import { Roadmap } from './pages/Roadmap.tsx'
import { SettingsPage } from './pages/Settings.tsx'
import { SignIn } from './pages/SignIn.tsx'
import { SundayPage } from './pages/Sunday.tsx'

export function App() {
  const { user, loading } = useSession()
  if (loading) return <p className="loading" role="status">Opening your course…</p>
  return user ? <Shell /> : <SignIn />
}

const Mark = () => <svg viewBox="0 0 64 64" className="mark" aria-hidden="true"><rect width="64" height="64" rx="16" /><path d="M18 20l12 12-12 12M34 46h13" /></svg>

function Shell() {
  const store = useStore()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const { theme } = settings(store)
  const next = nextDay(doneDays(store))

  useEffect(() => { setMenu(false); if (!location.hash) window.scrollTo(0, 0) }, [pathname])
  useEffect(() => {
    localStorage.setItem('course-theme', theme)
    const media = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => { document.documentElement.dataset.theme = theme === 'dark' || (theme === 'system' && media.matches) ? 'dark' : 'light' }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  const nav = [['/', 'Home'], ['/roadmap', 'Roadmap'], [`/day/${next ?? 240}`, 'Lesson'], ['/projects', 'Projects'], ['/notes', 'Notes'], ['/resources', 'Resources'], ['/jobs', 'Jobs'], ['/settings', 'Settings'], ['/help', 'Help']]
  // The site takes the colour of the month on the screen: the open lesson, or the next one.
  const open = Number(/^\/day\/(\d+)$/.exec(pathname)?.[1])
  const week = Number(/^\/week\/(\d+)\//.exec(pathname)?.[1])
  const month = week ? course.weeks[week - 1]?.month : day(open >= 1 && open <= TOTAL ? open : next ?? TOTAL).month
  const here = (label: string) => label === 'Lesson' && /^\/(day|week)\//.test(pathname)
  return (
    <div className="app" data-month={month ?? 1}>
      <a className="skip" href="#main">Skip to the page</a>
      <header className="sidebar" data-open={menu}>
        <div className="brand-row">
          <Link to="/" className="brand"><Mark /><span>AI + Cybersecurity</span></Link>
          {menu && <button type="button" className="button small menu-button" onClick={() => setMenu(false)}>Close</button>}
        </div>
        <div className="menu" id="nav">
          <nav aria-label="Main">
            {nav.map(([to, label]) => <NavLink key={label} to={to} end={to === '/'} className={here(label) ? 'active' : undefined} aria-current={here(label) ? 'page' : undefined}><Icon name={label} />{label}</NavLink>)}
          </nav>
          <SyncStatus />
        </div>
        {!menu && (store.state === 'offline' || store.state === 'error' || store.storageFull) && <div className="sync-bar"><SyncStatus /></div>}
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/day/:n" element={<LessonPage />} />
          <Route path="/week/:n/sunday" element={<SundayPage />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help" element={<Help />} />
          <Route path="*" element={<div className="page"><h1>Page not found</h1><p><Link to="/">Go to Home</Link></p></div>} />
        </Routes>
      </main>
      <nav className="tabs" aria-label="Quick menu">
        {nav.filter(([, l]) => ['Home', 'Roadmap', 'Lesson', 'Notes'].includes(l)).map(([to, label]) => <NavLink key={label} to={to} end={to === '/'} onClick={() => setMenu(false)} className={here(label) ? 'active' : undefined} aria-current={here(label) ? 'page' : undefined}><Icon name={label} />{label}</NavLink>)}
        <button type="button" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}><Icon name="More" />More</button>
      </nav>
    </div>
  )
}

function SyncStatus() {
  const store = useStore()
  const n = store.pending
  const changes = `${n} ${n === 1 ? 'change' : 'changes'}`
  const text = store.storageFull ? 'This browser is out of space. Keep the internet on so your work is saved online.'
    : store.state === 'offline' ? (n ? `Offline. ${changes} saved in this browser.` : 'Offline. Your work is saved in this browser.')
    : store.state === 'error' ? `Not saved online yet. ${store.message}`
    : n ? 'Saving…' : store.checked ? 'All changes saved' : 'Checking for changes…'
  return <p className="sync" role="status" data-state={store.storageFull ? 'error' : store.state}>{text}{(store.state === 'offline' || store.state === 'error') && <button type="button" className="link" onClick={() => void store.sync()}>Try again</button>}</p>
}
