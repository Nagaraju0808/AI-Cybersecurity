import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/bricolage-grotesque'
import './styles.css'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App.tsx'
import { SessionProvider } from './lib/session.tsx'
import { followUpdates } from './lib/update.ts'

followUpdates()

createRoot(document.getElementById('root')!).render(<BrowserRouter><SessionProvider><App /></SessionProvider></BrowserRouter>)
