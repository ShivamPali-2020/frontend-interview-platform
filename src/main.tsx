import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { MotionConfig, motion } from 'motion/react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { Docs } from './pages/Docs'
import { Episodes } from './pages/Episodes'
import { Home } from './pages/Home'
import { Interviews } from './pages/Interviews'
import { Learn } from './pages/Learn'
import { Loop } from './pages/Loop'
import { Questions } from './pages/Questions'
import { ReactLab } from './pages/ReactLab'
import './styles.css'

const Mission = lazy(() => import('./pages/Mission'))
const Assignment = lazy(() => import('./pages/Assignment'))
const Lesson = lazy(() => import('./pages/Lesson'))
const Interview = lazy(() => import('./pages/Interview'))

// Asks the browser not to evict our data when disk space runs low.
void navigator.storage?.persist?.()

const NAV = [
  { to: '/', label: 'Missions' },
  { to: '/learn', label: 'React story' },
  { to: '/docs', label: 'Docs' },
  { to: '/react', label: 'React Lab' },
  { to: '/interview', label: 'Mock interview' },
  { to: '/episodes', label: 'Namaste JavaScript' },
  { to: '/event-loop', label: 'Event loop' },
]

function App() {
  const { pathname } = useLocation()
  const [error, setError] = useState('')
  useEffect(() => {
    const show = (event: PromiseRejectionEvent) => setError(String(event.reason?.message ?? event.reason))
    window.addEventListener('unhandledrejection', show)
    return () => window.removeEventListener('unhandledrejection', show)
  }, [])

  return (
    <div className="flex min-h-full flex-col lg:h-full">
      <header className="flex h-14 shrink-0 items-center gap-4 overflow-x-auto border-b border-line px-5 text-sm">
        <Link to="/" className="flex items-center gap-2 font-display text-base font-semibold tracking-tight max-sm:hidden">
          <span className="size-2.5 rounded-xs bg-accent" /> Casework
        </Link>
        <nav className="flex gap-1">
          {NAV.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `relative rounded-full px-3 py-1.5 whitespace-nowrap ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav" className="absolute inset-0 rounded-full bg-raised" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </header>
      {error && (
        <p role="alert" className="flex justify-between gap-4 border-b border-line bg-panel px-5 py-2 text-sm text-fail">
          Something failed and may not be saved: {error}
          <button onClick={() => setError('')}>Dismiss</button>
        </p>
      )}
      <motion.main layoutScroll className="min-h-0 flex-1 lg:overflow-auto">
        <Suspense fallback={<p className="p-6 text-muted">Opening workspace…</p>}>
          <motion.div key={pathname} className="lg:h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/missions/:slug" element={<Mission />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/learn/questions" element={<Questions />} />
            <Route path="/learn/:slug" element={<Lesson />} />
            <Route path="/react" element={<ReactLab />} />
            <Route path="/react/:slug" element={<Assignment />} />
            <Route path="/interview" element={<Interviews />} />
            <Route path="/interview/:id" element={<Interview />} />
            <Route path="/episodes" element={<Episodes />} />
            <Route path="/event-loop" element={<Loop />} />
            <Route path="*" element={<p className="p-6 text-muted">Nothing here. <Link className="underline" to="/">Back to missions</Link></p>} />
          </Routes>
          </motion.div>
        </Suspense>
      </motion.main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
