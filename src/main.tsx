import '@fontsource-variable/instrument-sans'
import '@fontsource/instrument-serif'
import './styles.css'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App.tsx'
import { SessionProvider } from './lib/session.tsx'

createRoot(document.getElementById('root')!).render(<BrowserRouter><SessionProvider><App /></SessionProvider></BrowserRouter>)
