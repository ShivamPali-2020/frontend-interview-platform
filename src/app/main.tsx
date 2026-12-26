import { lazy, StrictMode, Suspense, useLayoutEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router'
import { useCalm } from '@/design/look'
import '@/design/styles.css'
import { useAccount } from '@/lib/account'
import { namePage } from '@/lib/pages'
import { cardOf, cards, kinds, tracks } from '@/lib/registry'
import { keepInSync } from '@/lib/sync'
import { TABS } from '@/lib/tabs'
import { broke, countVisits, opened } from '@/lib/visits'
import { Home } from './Home'
import { Rescue, Shell } from './Shell'

const Admin = lazy(() => import('@/features/admin/Admin'))
const Connected = lazy(() => import('@/features/ai/Connected'))
const Docs = lazy(() => import('@/features/docs/DocsPage'))
const Join = lazy(() => import('@/features/partners/Join'))
const Interview = lazy(() => import('@/features/interview/Hub'))
const ExampleCall = lazy(() => import('@/features/interview/ExampleCall'))
const Library = lazy(() => import('@/features/library/Library'))
const Room = lazy(() => import('@/features/interview/Room'))
const LearningMap = lazy(() => import('@/features/map/LearningMap'))
const Privacy = lazy(() => import('@/features/account/Privacy'))
const Profile = lazy(() => import('@/features/profile/Profile'))
const Support = lazy(() => import('@/features/support/SupportPage'))
const TrackPage = lazy(() => import('./TrackPage'))

// Asks the browser not to evict our data when disk space runs low.
void navigator.storage?.persist?.()
keepInSync()
countVisits()

// After an update of the site, the old files are gone. Loading the page again gets the new ones.
// Firefox and Safari also stop loading when somebody leaves the page, and nobody may be called back then.
let left = 0
window.addEventListener('beforeunload', () => void (left = Date.now()))
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloaded'))
  if (Date.now() - Math.max(left, last) < 10_000) return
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

/** Only for people who help with the site. For everybody else, there is no such page. */
const FrontDesk = () => (useAccount().staff ? <Admin /> : <Missing />)

/** An old address of a page. What was chosen there stays. */
const Moved = ({ to }: { to: string }) => <Navigate to={to + useLocation().search} replace />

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
  const { pathname, hash } = useLocation()
  const [, first = '', second, third] = pathname.split('/')
  // The tabs of a topic are one page, but every exercise and every interview is one of its own.
  const page = third || Number(second) || second === 'example' ? pathname : first
  const clicked = useNavigationType() === 'PUSH'
  // A new page begins at its top. After "back", the browser finds the old place by itself.
  useLayoutEffect(() => { if (clicked && !hash) scrollTo(0, 0) }, [page])
  // Not in an effect that waits for the end of the animation, because some leave before it.
  useLayoutEffect(() => {
    opened(pathname)
    namePage(pathname)
  }, [pathname])
  return (
    <Shell>
      {/* Outside of the key, so that the old page stays until the new one is ready. */}
      <Suspense>
        <Rescue key={page}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/map" element={<LearningMap />} />
            <Route path="/library" element={<Library />} />
            <Route path="/watch" element={<Moved to="/library" />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/support" element={<Support />} />
            <Route path="/admin/:tab?" element={<FrontDesk />} />
            <Route path="/connect" element={<Connected />} />
            <Route path="/join/:token" element={<Join />} />
            {['/interview', '/interview/quick', '/interview/day', '/interview/friend'].map((path) => <Route key={path} path={path} element={<Interview />} />)}
            <Route path="/interview/example" element={<ExampleCall />} />
            <Route path="/interview/:id" element={<Room />} />
            <Route path="/questions" element={<Moved to="/interview/quick" />} />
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

// A page that breaks is caught by `Rescue`. Then the browser itself says nothing any more.
const onCaughtError = (error: unknown) => {
  console.error(error)
  broke(error)
}
createRoot(document.getElementById('root')!, { onCaughtError }).render(<StrictMode><Root /></StrictMode>)
