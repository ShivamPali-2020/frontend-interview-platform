import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router'
import { Episodes } from './pages/Episodes'
import { Home } from './pages/Home'
import './styles.css'

const Mission = lazy(() => import('./pages/Mission'))

// Asks the browser not to evict our data when disk space runs low.
void navigator.storage?.persist?.()

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'text-ink' : 'text-muted hover:text-ink')

function App() {
  const [error, setError] = useState('')
  useEffect(() => {
    const show = (event: PromiseRejectionEvent) => setError(String(event.reason?.message ?? event.reason))
    window.addEventListener('unhandledrejection', show)
    return () => window.removeEventListener('unhandledrejection', show)
  }, [])

  return (
    <div className="flex min-h-full flex-col lg:h-full">
      <header className="flex h-12 shrink-0 items-center gap-6 border-b border-line px-5 text-sm">
        <Link to="/" className="flex items-center gap-2 font-medium tracking-tight">
          <span className="size-2.5 rounded-xs bg-accent" /> Casework
        </Link>
        <nav className="flex gap-5">
          <NavLink to="/" className={navClass}>Missions</NavLink>
          <NavLink to="/episodes" className={navClass}>Namaste JavaScript</NavLink>
        </nav>
      </header>
      {error && (
        <p role="alert" className="flex justify-between gap-4 border-b border-line bg-panel px-5 py-2 text-sm text-fail">
          Something failed and may not be saved: {error}
          <button onClick={() => setError('')}>Dismiss</button>
        </p>
      )}
      <main className="min-h-0 flex-1 lg:overflow-auto">
        <Suspense fallback={<p className="p-6 text-muted">Opening workspace…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/missions/:slug" element={<Mission />} />
            <Route path="/episodes" element={<Episodes />} />
            <Route path="*" element={<p className="p-6 text-muted">Nothing here. <Link className="underline" to="/">Back to missions</Link></p>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
