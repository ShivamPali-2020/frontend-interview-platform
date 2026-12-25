import { lazy, StrictMode, Suspense } from 'react'
import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router'
import { useCalm } from '@/design/look'
import '@/design/styles.css'
import { cardOf, cards, kinds, tracks } from '@/lib/registry'
import { keepInSync } from '@/lib/sync'
import { TABS } from '@/lib/tabs'
import { Home } from './Home'
import { Rescue, Shell } from './Shell'
import { TrackPage } from './TrackPage'

const Connected = lazy(() => import('@/features/ai/Connected'))
const Docs = lazy(() => import('@/features/docs/DocsPage'))
const Join = lazy(() => import('@/features/partners/Join'))
const Lobby = lazy(() => import('@/features/interview/Lobby'))
const Room = lazy(() => import('@/features/interview/Room'))
const LearningMap = lazy(() => import('@/features/map/LearningMap'))
const Privacy = lazy(() => import('@/features/account/Privacy'))
const Profile = lazy(() => import('@/features/profile/Profile'))
const Questions = lazy(() => import('@/features/questions/Questions'))
const Watch = lazy(() => import('@/features/watch/Watch'))

// Asks the browser not to evict our data when disk space runs low.
void navigator.storage?.persist?.()
keepInSync()

// After an update of the site, the old files are gone. Loading the page again gets the new ones.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloaded'))
  if (Date.now() - last < 10_000) return
  event.preventDefault()
  sessionStorage.setItem('reloaded', String(Date.now()))
  location.reload()
})

function Track() {
  const { track = '', tab } = useParams()
  return tracks[track] && (!tab || tab in TABS) ? <TrackPage slug={track} tab={tab} /> : <Missing />
}

/** One exercise, shown by the page of its kind, in the colour of its track. */
function Exercise() {
  const { pathname } = useLocation()
  const card = cards.find((card) => card.path === pathname)
  if (!card) return <Missing />
  const { Page } = kinds[card.kind]!
  return <div data-note={tracks[card.track]!.colour}><Page key={card.path} card={card} /></div>
}

/** Addresses can change, but not the last part of an exercise. */
function Missing() {
  const moved = cardOf(useLocation().pathname.split('/').at(-1))
  if (moved) return <Navigate to={moved.path} replace />
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="title text-5xl">Nobody has drawn here yet</h1>
      <p className="hand mt-4 text-2xl text-accent">This address leads to an empty part of the board.</p>
      <Link className="btn-primary mt-8" to="/">Back to today</Link>
    </div>
  )
}

function App() {
  const { pathname } = useLocation()
  const [, track = '', , exercise] = pathname.split('/')
  return (
    <Shell>
      {/* Outside of the key, so that the old page stays until the new one is ready. The tabs of a topic are one page. */}
      <Suspense>
        <Rescue key={tracks[track] && !exercise ? track : pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/map" element={<LearningMap />} />
            <Route path="/watch" element={<Watch />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/questions" element={<Questions />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/connect" element={<Connected />} />
            <Route path="/join/:token" element={<Join />} />
            <Route path="/interview" element={<Lobby />} />
            <Route path="/interview/:id" element={<Room />} />
            <Route path="/:track/:tab?" element={<Track />} />
            <Route path="/:track/:kind/:slug" element={<Exercise />} />
            <Route path="*" element={<Missing />} />
          </Routes>
        </Rescue>
      </Suspense>
    </Shell>
  )
}

const Root = () => (
  <MotionConfig reducedMotion={useCalm() ? 'always' : 'never'}>
    <BrowserRouter><App /></BrowserRouter>
  </MotionConfig>
)

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
