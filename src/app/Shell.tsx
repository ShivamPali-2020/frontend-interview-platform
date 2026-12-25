import { motion } from 'motion/react'
import { Component, useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { Logo } from '@/design/board'
import { turnCalm, turnTheme, useCalm, useTheme } from '@/design/look'
import { Avatar } from '@/features/account/Avatar'
import { Reminder, SupportButton } from '@/features/support/SupportNote'
import { useAccount } from '@/lib/account'
import { tracks } from '@/lib/registry'
import { SOON } from './soon'

const PLACES = [
  ...Object.entries(tracks).map(([slug, { title }]) => ({ to: `/${slug}`, title })),
  { to: '/interview', title: 'Interview' },
  { to: '/map', title: 'Map' },
  { to: '/watch', title: 'Watch' },
  { to: '/docs', title: 'Docs' },
]
/** With more topics, the row needs a wider window. Below that, everything is behind a button. */
const MENU = PLACES.length > 7 ? { row: 'max-xl:hidden', button: 'xl:hidden' } : { row: 'max-lg:hidden', button: 'lg:hidden' }

/** The frame of every page. Pages with `data-full` fill the window and hide the footer. */
export const Shell = ({ children }: { children: ReactNode }) => (
  <>
    <Header />
    <Failure />
    <main className="min-h-[calc(100dvh-11rem)] overflow-x-clip has-data-full:[&+footer]:hidden">{children}</main>
    <Footer />
    <Reminder />
  </>
)

function Header() {
  const theme = useTheme()
  const calm = useCalm()
  const { person, logins } = useAccount()
  const round = 'grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-raised aria-pressed:bg-raised aria-pressed:text-accent'
  return (
    <header className="bar sticky top-0 z-30 h-(--header) px-3 pt-3 sm:px-5">
      <div className="sheet flex h-14 items-center gap-1 rounded-full! pr-2.5 pl-3">
        <Link to="/" className="group title mr-auto flex items-center gap-2.5 pr-3 text-lg whitespace-nowrap"><Logo className="size-8" /> Engineering Gym</Link>
        <nav aria-label="Main" className={`flex ${MENU.row}`}>
          {PLACES.map(({ to, title }) => (
            <NavLink key={to} to={to} className="group relative px-2 py-1.5 xl:px-3 text-[0.94rem] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink">
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="place" className="absolute inset-0 border-2 border-you" transition={{ type: 'spring', stiffness: 380, damping: 32 }}><Handles /></motion.span>}
                  <span className="relative">{title}</span>
                </>
              )}
            </NavLink>
          ))}
          <button popoverTarget="soon" className="px-2 py-1.5 text-[0.94rem] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink xl:px-3">Soon</button>
        </nav>
        <span aria-hidden className={`mx-2 h-6 w-[1.5px] bg-line ${MENU.row}`} />
        <button className={round} aria-pressed={calm} onClick={turnCalm} title="Calm: nothing moves" aria-label="Calm: nothing moves">
          <Icon d={calm ? 'M4 12h16' : 'M3 14c2.5-6 5-6 6 0s3.5 6 6 0 3.5-6 6-3'} />
        </button>
        <button className={round} onClick={turnTheme} title={theme === 'day' ? 'Night' : 'Day'} aria-label={theme === 'day' ? 'Switch to night' : 'Switch to day'}>
          <Icon d={theme === 'day' ? 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z' : 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'} />
        </button>
        <Link to="/profile" className={round} title="Your progress" aria-label="Your progress">{person ? <Avatar person={person} className="size-7 text-sm" /> : <Icon d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />}</Link>
        {!person && logins.length > 0 && <Link to="/profile" className="btn max-sm:hidden">Sign in</Link>}
        <button popoverTarget="menu" className={`${round} ${MENU.button}`} aria-label="Menu"><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
      </div>
      <nav id="menu" popover="auto" aria-label="All pages" className="sheet inset-auto top-20 right-3 m-0 w-60 p-2 text-ink shadow-2xl sm:right-5" onClick={(e) => e.currentTarget.hidePopover()}>
        {PLACES.map(({ to, title }) => <NavLink key={to} to={to} className="block rounded-xl px-4 py-2.5 font-semibold hover:bg-raised aria-[current=page]:bg-raised">{title}</NavLink>)}
        <Soon />
      </nav>
      <div id="soon" popover="auto" className="sheet inset-auto top-20 right-5 m-0 w-52 p-2 text-ink shadow-2xl supports-[position-area:bottom]:top-4 supports-[position-area:bottom]:right-auto supports-[position-area:bottom]:[position-area:bottom]"><Soon /></div>
    </header>
  )
}

/** Topics that nobody can open yet. */
const Soon = () => (
  <>
    <p className="hand px-4 pt-2 text-xl text-accent">Coming soon</p>
    <ul>{SOON.map(({ title }) => <li key={title} className="px-4 py-2 font-semibold text-faint">{title}</li>)}</ul>
  </>
)

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

/** The page that is open is "selected", as in a drawing tool. */
const Handles = () => ['-top-1 -left-1', '-top-1 -right-1', '-bottom-1 -left-1', '-right-1 -bottom-1'].map((place) => <i key={place} className={`absolute size-1.5 border-[1.5px] border-you bg-panel ${place}`} />)

/** Tells you when something failed in the background, because it may not be saved. */
function Failure() {
  const [error, setError] = useState('')
  useEffect(() => {
    const show = (event: PromiseRejectionEvent) => setError(String(event.reason?.message ?? event.reason))
    window.addEventListener('unhandledrejection', show)
    return () => window.removeEventListener('unhandledrejection', show)
  }, [])
  return error && (
    <p role="alert" className="sheet mx-5 mb-4 flex justify-between gap-4 px-5 py-2 text-sm text-fail">
      Something failed and may not be saved: {error}
      <button className="font-semibold underline" onClick={() => setError('')}>Dismiss</button>
    </p>
  )
}

const Footer = () => (
  <footer className="mx-auto max-w-6xl px-5">
    <div className="flex flex-wrap items-center justify-between gap-4 border-t-[1.5px] border-dashed border-edge py-7">
      <p>Made with hard work & love by <a href="https://www.linkedin.com/in/shivam-pali/" target="_blank" rel="noreferrer" className="font-bold underline decoration-2 underline-offset-4 hover:text-accent">Shivam Pali</a> ❤️</p>
      <div className="flex gap-6"><Link to="/privacy" className="font-bold underline decoration-2 underline-offset-4 hover:text-accent">Privacy</Link><SupportButton /></div>
    </div>
  </footer>
)

/** Catches what a page throws, such as a file that could not load. Give it a new `key` for every page. */
export class Rescue extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError = (error: Error) => ({ error })
  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div role="alert" className="mx-auto max-w-xl px-5 py-20">
        <h1 className="title text-4xl">This page did not open</h1>
        <p className="mt-3 text-muted">{error.message}</p>
        <button className="btn-primary mt-6" onClick={() => location.reload()}>Load it again</button>
      </div>
    )
  }
}
