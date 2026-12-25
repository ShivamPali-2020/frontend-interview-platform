import { motion } from 'motion/react'
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { MiniBar, Rack } from '@/design/Barbell'
import { Logo } from '@/design/board'
import { turnCalm, turnTheme, useCalm, useTheme } from '@/design/look'
import { Strip } from '@/design/Tabs'
import { Avatar } from '@/features/account/Avatar'
import { Reminder, SupportButton } from '@/features/support/SupportNote'
import { useAccount } from '@/lib/account'
import { tracks } from '@/lib/registry'
import { nameOf, stackOf, useRoles, type Role } from '@/lib/roles'

const PLACES = [{ to: '/', title: 'Today' }, { to: '/interview', title: 'Interview' }, { to: '/library', title: 'Library' }]

/** The frame of every page. Pages with `data-full` fill the window. They hide the footer and the row of topics. */
export function Shell({ children }: { children: ReactNode }) {
  const roles = useRoles()
  return (
    <>
      <Header roles={roles} />
      <Stack roles={roles} />
      <Failure />
      <main className="min-h-[calc(100dvh-13.25rem)] overflow-x-clip has-data-full:[&+footer]:hidden">{children}</main>
      <Footer />
      <Reminder />
    </>
  )
}

const useOpenTopic = () => useLocation().pathname.split('/')[1]!

function Header({ roles }: { roles?: Role[] }) {
  const open = useOpenTopic()
  const topic = tracks[open]
  const { person, logins } = useAccount()
  return (
    <header className="bar sticky top-0 z-30 h-(--header) px-3 pt-3 sm:px-5">
      <div className="sheet flex h-14 items-center gap-1 rounded-full! pr-2.5 pl-3">
        <Link to="/" className="group title flex items-center gap-2.5 text-lg whitespace-nowrap"><Logo className="size-8 shrink-0" /><span className={`${roles && roles.length > 1 ? 'max-[24rem]:sr-only' : 'max-[22.4rem]:sr-only'} ${topic ? 'max-lg:full:sr-only' : ''}`}>Engineering Gym</span></Link>
        <nav aria-label="Main" className="ml-5 flex gap-1 max-md:hidden">
          {PLACES.map(({ to, title }) => (
            <NavLink key={to} to={to} end={to === '/'} className="group relative px-3.5 py-1.5 text-[0.94rem] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink">
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="place" className="absolute inset-0 border-2 border-you" transition={{ type: 'spring', stiffness: 380, damping: 32 }}><Handles /></motion.span>}
                  <span className="relative">{title}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <span className="flex-1" />
        {/* Where the row of topics is hidden, this leads back. */}
        {topic && <Link to={`/${open}`} data-note={topic.colour} className="mr-1 hidden items-center gap-1.5 rounded-full border-[1.5px] border-edge bg-note py-1.5 pr-4 pl-2.5 text-[0.94rem] font-semibold whitespace-nowrap text-pen transition-transform hover:-translate-x-1 full:flex"><Icon d="M19 12H5M11 6l-6 6 6 6" /> {topic.title}</Link>}
        {roles && (
          <button popoverTarget="rack" aria-label={`You train for ${nameOf(roles)}. Change it`} className={`flex h-10 shrink-0 items-center gap-2.5 rounded-full border-[1.5px] border-edge bg-raised px-3 text-[0.94rem] font-bold whitespace-nowrap transition-colors hover:bg-panel sm:px-3.5 ${topic ? 'max-lg:full:hidden' : ''}`}>
            <MiniBar roles={roles} /><span className="max-lg:hidden max-xl:full:hidden">{nameOf(roles)}</span>
          </button>
        )}
        <Switches className="ml-1.5 max-md:hidden" />
        {!person && logins.length > 0 && <Link to="/profile" className="btn max-lg:hidden">Sign in</Link>}
        <button popoverTarget="menu" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-raised md:hidden" aria-label="Menu"><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
      </div>
      <nav id="menu" popover="auto" aria-label="All pages" className="sheet inset-auto top-20 right-3 m-0 w-60 p-2 text-ink shadow-2xl" onClick={(e) => e.currentTarget.hidePopover()}>
        {[...PLACES, { to: '/map', title: 'The whole board' }].map(({ to, title }) => <NavLink key={to} to={to} end={to === '/'} className="block rounded-xl px-4 py-2.5 font-semibold hover:bg-raised aria-[current=page]:bg-raised">{title}</NavLink>)}
        <Switches className="mt-1 justify-between border-t-[1.5px] border-line px-3 pt-2" />
      </nav>
      {roles && (
        <section id="rack" popover="auto" aria-label="What do you train for?" className="sheet inset-auto top-20 right-3 m-0 w-[min(27rem,calc(100vw-1.5rem))] px-4 pt-4 pb-5 text-ink shadow-2xl sm:right-5 sm:px-5">
          <h2 className="hand mb-3.5 text-[1.65rem] leading-tight text-accent">What do you train for?</h2>
          <Rack roles={roles} small />
          <p className="mt-4 text-sm text-muted">Take one or several. One plate always stays on. Your progress is the same on every plate.</p>
        </section>
      )}
    </header>
  )
}

/** Calm, night, and your own page. */
function Switches({ className }: { className: string }) {
  const theme = useTheme()
  const calm = useCalm()
  const { person } = useAccount()
  const round = 'grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-raised aria-pressed:bg-raised aria-pressed:text-accent'
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button className={round} aria-pressed={calm} onClick={turnCalm} title="Calm: nothing moves" aria-label="Calm: nothing moves">
        <Icon d={calm ? 'M4 12h16' : 'M3 14c2.5-6 5-6 6 0s3.5 6 6 0 3.5-6 6-3'} />
      </button>
      <button className={round} onClick={turnTheme} title={theme === 'day' ? 'Night' : 'Day'} aria-label={theme === 'day' ? 'Switch to night' : 'Switch to day'}>
        <Icon d={theme === 'day' ? 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z' : 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'} />
      </button>
      <Link to="/profile" className={round} title="Your progress" aria-label="Your progress">{person ? <Avatar person={person} className="size-7 text-sm" /> : <Icon d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />}</Link>
    </div>
  )
}

/** The topics of your roles hang from the bar. One of another role hangs there, too, as long as it is open. Behind them, everybody sees what is coming. */
function Stack({ roles }: { roles?: Role[] }) {
  const open = useOpenTopic()
  const mine = roles && stackOf(roles)
  const all = mine ? Object.entries(tracks) : []
  const ready = all.filter(([slug, { soon }]) => !soon && (slug === open || mine!.includes(slug)))
  const coming = all.filter(([, { soon }]) => soon)
  const hang = ([slug, { title, colour, soon }]: (typeof all)[number], i: number) => (
    <li key={slug} className="shrink-0">
      <NavLink to={`/${slug}`} data-note={colour} data-soon={soon && ''} className="hang" style={{ '--i': i } as CSSProperties}>{title}{soon && <span className="sr-only"> (coming soon)</span>}</NavLink>
    </li>
  )
  return (
    <div className="-mt-4 full:hidden">
      <Strip label="Your tech stack" open={open} className="min-h-13 gap-1.5 px-7 sm:px-10">
        {ready.map(hang)}
        {coming.length > 0 && <li aria-hidden className="hand shrink-0 pt-2 pr-0.5 pl-4 text-xl leading-tight text-muted">soon:</li>}
        {coming.map((topic, i) => hang(topic, ready.length + i))}
      </Strip>
    </div>
  )
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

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
