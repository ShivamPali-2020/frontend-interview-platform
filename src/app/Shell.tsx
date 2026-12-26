import { motion } from 'motion/react'
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { MiniBar, Rack } from '@/design/Barbell'
import { Logo } from '@/design/board'
import { Icon } from '@/design/Icon'
import { turnCalm, turnTheme, useCalm, useTheme } from '@/design/look'
import { Strip } from '@/design/Tabs'
import { Avatar } from '@/features/account/Avatar'
import { News } from '@/features/news/News'
import { Reminder } from '@/features/support/SupportNote'
import { useAccount } from '@/lib/account'
import { tracks } from '@/lib/registry'
import { nameOf, stackOf, useRoles, type Role } from '@/lib/roles'
import { goBack, labelOf, useWayBack, type Step } from '@/lib/wayBack'

const PLACES = [{ to: '/', title: 'Today' }, { to: '/interview', title: 'Interview' }, { to: '/library', title: 'Library' }]

/** The frame of every page. Pages with `data-full` fill the window. They hide the footer and the row of topics. */
export function Shell({ children }: { children: ReactNode }) {
  const roles = useRoles()
  return (
    <>
      <Header roles={roles} />
      <Stack roles={roles} />
      <Failure />
      <News />
      <main className="min-h-[calc(100dvh-13.25rem)] overflow-x-clip has-data-full:[&+footer]:hidden">{children}</main>
      <Footer />
      <Reminder />
    </>
  )
}

const useOpenTopic = () => useLocation().pathname.split('/')[1]!

function Header({ roles }: { roles?: Role[] }) {
  const way = useWayBack()
  const { person, logins, staff, waiting } = useAccount()
  return (
    <header className="bar sticky top-0 z-30 h-(--header) px-3 pt-3 sm:px-5">
      <div className="sheet flex h-14 items-center gap-1 rounded-full! pr-2.5 pl-3">
        <Link to="/" className="group title flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5 sm:text-lg"><Logo className="size-8 shrink-0" /><span className={way ? 'sr-only' : `max-[27.5rem]:w-min max-[27.5rem]:text-[0.86rem] max-[27.5rem]:leading-[1.05] max-[27.5rem]:whitespace-normal md:max-[54rem]:sr-only ${roles && roles.length > 1 ? 'max-[30rem]:sr-only' : 'max-[24.3rem]:sr-only'}`}>Engineering Gym</span></Link>
        {way && <Back way={way} />}
        <nav aria-label="Main" className="ml-5 flex gap-1 max-md:hidden">
          {PLACES.map(({ to, title }) => (
            <NavLink key={to} to={to} end={to === '/'} className={to === '/interview' ? 'group btn-call relative mx-1.5 text-[0.94rem]' : 'group relative px-3.5 py-1.5 text-[0.94rem] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink'}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="place" className={`absolute border-2 border-you ${to === '/interview' ? '-inset-1' : 'inset-0'}`} transition={{ type: 'spring', stiffness: 380, damping: 32 }}><Handles /></motion.span>}
                  {to === '/interview' && <Live />}
                  <span className="relative">{title}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <span className="flex-1" />
        <NavLink to="/interview" aria-label="Interview" className="btn-call relative size-10 shrink-0 p-0! md:hidden"><Icon name="phone" /><span className="absolute top-0 right-0"><Live /></span></NavLink>
        {roles && (
          <button popoverTarget="rack" aria-label={`You train for ${nameOf(roles)}. Change it`} className={`flex h-10 shrink-0 items-center gap-2.5 rounded-full border-[1.5px] border-edge bg-raised px-3 text-[0.94rem] font-bold whitespace-nowrap transition-colors hover:bg-panel sm:px-3.5 ${way ? 'max-lg:hidden' : ''}`}>
            <MiniBar roles={roles} /><span className={way ? 'max-xl:hidden' : 'max-lg:hidden'}>{nameOf(roles)}</span>
          </button>
        )}
        <Coffee />
        <Switches className="ml-1 max-md:hidden" />
        {!person && logins.length > 0 && <Link to="/profile" className="btn max-[69rem]:hidden">Sign in</Link>}
        {staff && (
          <NavLink to="/admin" title="Front desk" aria-label={waiting ? `Front desk, ${waiting} waiting` : 'Front desk'} className="relative grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-raised aria-[current=page]:bg-raised aria-[current=page]:text-accent max-md:hidden">
            <Icon name="desk" />
            {!!waiting && <span aria-hidden className="absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[0.7rem] leading-none font-bold text-canvas">{waiting > 99 ? '99+' : waiting}</span>}
          </NavLink>
        )}
        <button popoverTarget="menu" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-raised md:hidden" aria-label="Menu"><Icon name="menu" /></button>
      </div>
      <nav id="menu" popover="auto" aria-label="All pages" className="sheet inset-auto top-20 right-3 m-0 w-60 p-2 text-ink shadow-2xl" onClick={(e) => e.currentTarget.hidePopover()}>
        {[...PLACES, { to: '/map', title: 'The whole board' }, ...(staff ? [{ to: '/admin', title: `Front desk${waiting ? ` (${waiting})` : ''}` }] : [])].map(({ to, title }) => <NavLink key={to} to={to} end={to === '/'} className="block rounded-xl px-4 py-2.5 font-semibold hover:bg-raised aria-[current=page]:bg-raised">{title}</NavLink>)}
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

/** Every page below the places and the topics begins with this, where everybody looks for it. It says where it leads. */
function Back({ way }: { way: Step }) {
  const { name, tab, colour } = labelOf(way.to)
  return (
    <Link to={way.to} onClick={(event) => goBack(event, way)} data-note={colour} title={`Back to ${name}${tab ? `, ${tab}` : ''}`} className={`stick group ml-2 flex h-10 min-w-0 items-center gap-1.5 rounded-full border-[1.5px] border-edge pr-4 pl-2.5 text-[0.94rem] font-semibold ${colour ? 'bg-note text-pen' : 'bg-panel hover:bg-raised'}`}>
      <Icon name="back" className="size-5 shrink-0 transition-transform group-hover:-translate-x-1" />
      <span className="sr-only">Back to </span>
      <span className="max-w-40 truncate xl:max-w-72">{name}{tab && <span className="max-lg:hidden"> · {tab}</span>}</span>
    </Link>
  )
}

/** How people can help stands on every page. The coffee lies on the bar already when they arrive. While you solve something, only the cup is there. */
const Coffee = () => (
  <Link to="/support?plate=Coffee" data-note="yellow" title="Buy me a coffee" aria-label="Buy me a coffee" className="group stick ml-1 flex h-10 min-w-10 max-[22rem]:hidden shrink-0 -rotate-2 items-center justify-center gap-2 rounded-full border-[1.5px] border-edge bg-note text-[0.94rem] font-bold whitespace-nowrap text-pen transition-transform duration-300 ease-spring hover:scale-105 hover:rotate-0 xl:not-full:px-3.5">
    <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 10.5h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM16.5 12h1a2.5 2.5 0 0 1 0 5h-1.4" />
      <path className="group-hover:animate-[steam_1.3s_linear_infinite]" d="M8.3 7.2c-1.3-1.5 1.1-2.2 0-4M12.7 7.2c-1.3-1.5 1.1-2.2 0-4" />
    </svg>
    <span className="max-xl:hidden full:hidden">Buy me a coffee</span>
  </Link>
)

/** Calm, night, and your own page. */
function Switches({ className }: { className: string }) {
  const theme = useTheme()
  const calm = useCalm()
  const { person } = useAccount()
  const round = 'grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-raised aria-pressed:bg-raised aria-pressed:text-accent'
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button className={round} aria-pressed={calm} onClick={turnCalm} title="Calm: nothing moves" aria-label="Calm: nothing moves">
        <Icon name={calm ? 'calm' : 'lively'} />
      </button>
      <button className={round} onClick={turnTheme} title={theme === 'day' ? 'Night' : 'Day'} aria-label={theme === 'day' ? 'Switch to night' : 'Switch to day'}>
        <Icon name={theme === 'day' ? 'night' : 'day'} />
      </button>
      <Link to="/profile" className={round} title="Your progress" aria-label="Your progress">{person ? <Avatar person={person} className="size-7 text-sm" /> : <Icon name="person" />}</Link>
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

/** Somebody is there for you. The dot rests while you solve something. */
const Live = () => <span aria-hidden data-note="green" className="relative block size-2.5 rounded-full border-[1.5px] border-edge bg-note before:absolute before:-inset-[1.5px] before:animate-ping before:rounded-full before:bg-note full:before:hidden" />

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
      <div className="flex gap-6"><Link to="/privacy" className="font-bold underline decoration-2 underline-offset-4 hover:text-accent">Privacy</Link><Link to="/support" className="font-bold underline decoration-2 underline-offset-4 hover:text-accent">Support me if it helped you</Link></div>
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
