import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Drawn } from '@/design/board'
import type { Numbers } from '@/lib/api'
import { cards, tracks, type Colour } from '@/lib/registry'
import { Bars } from './chart'
import { cornerIn } from './numbers'

type Zone = { slug: string; title: string; colour: Colour; doodle: string[] }
const zones: Zone[] = [
  ...Object.entries(tracks).filter(([, { soon }]) => !soon).map(([slug, { title, colour, doodle }]) => ({ slug, title, colour, doodle })),
  { slug: 'interview', title: 'Interview', colour: 'green', doodle: ['M58 22H142a10 10 0 0 1 10 10V70a10 10 0 0 1 -10 10H92L74 98V80H58a10 10 0 0 1 -10 -10V32a10 10 0 0 1 10 -10z', 'M78 44v14M92 38v26M106 32v38M120 42v18'] },
  { slug: 'library', title: 'Library', colour: 'teal', doodle: ['M30 96H170', 'M46 96V30h16v66', 'M66 96V42h14v54', 'M84 96V24h18v72', 'M110 95L128 36l14 5l-17 56'] },
]
/** So many people have room in one zone. */
const ROOM = 27

/** The gym from above. Each figure stands for some visits, and stands where people were. Choose a zone, and you see what they did there. */
export function Floor({ numbers }: { numbers: Numbers }) {
  const [open, setOpen] = useState(zones[0]!.slug)
  const corners = zones.map((zone) => ({ ...zone, ...cornerIn(numbers, zone.slug) }))
  const most = Math.max(...corners.map(({ visits }) => visits))
  const each = Math.ceil(most / ROOM) || 1
  const entrance = cornerIn(numbers, 'today').visits
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div>
        <div className="relative rounded-xl border-[5px] border-edge p-3 sm:p-4">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] sm:gap-3">
            {corners.map(({ slug, title, colour, doodle, visits }, i) => (
              <li key={slug}>
                <button data-note={colour} aria-pressed={slug === open} onClick={() => setOpen(slug)} className="group relative flex h-48 w-full flex-col items-start overflow-hidden rounded-lg bg-note p-2.5 text-left text-pen outline-offset-2 outline-you aria-pressed:outline-3 sm:h-56 sm:p-3.5">
                  <Drawn viewBox="0 0 200 110" paths={doodle} delay={0.2 + i * 0.12} className="absolute top-3 right-3 w-22 opacity-35 transition-transform max-sm:hidden duration-500 ease-spring group-hover:-rotate-3 group-hover:scale-105" />
                  <span className="title relative text-lg leading-tight">{title}</span>
                  <span className="relative mt-1 text-sm"><b className="text-3xl font-extrabold tracking-tight">{visits.toLocaleString('en')}</b> {visits === 1 ? 'visit' : 'visits'}</span>
                  <Crowd size={Math.ceil(visits / each)} seed={i * 5} />
                </button>
              </li>
            ))}
          </ul>
          <Door />
        </div>
        <div className="mt-2 grid min-h-18 grid-cols-[1fr_4rem_1fr] gap-x-4 text-sm text-muted">
          <p className="flex items-center gap-2 self-start"><Figure className="w-3.5 text-ink" /> {each === 1 ? 'One figure is one visit' : `One figure stands for ${each} visits`}</p>
          <p className="col-start-3 pt-0.5"><b className="text-ink">{entrance.toLocaleString('en')}</b> visits to “Today”, right behind the door</p>
        </div>
      </div>
      <Corner key={open} {...corners.find(({ slug }) => slug === open)!} />
    </div>
  )
}

/** People stand around by chance, but each time in the same places. */
const Crowd = ({ size, seed }: { size: number; seed: number }) => (
  <span aria-hidden className="absolute inset-x-3 bottom-2 h-22 sm:h-28">
    {Array.from({ length: Math.min(size, ROOM) }, (_, i) => {
      const place = ((i + seed) * 10) % ROOM
      const chance = (n: number) => ((place * 37 + seed * 11 + n * 53) % 17) / 17 - 0.5
      return (
        <span key={i} className="absolute" style={{ left: `${((place % 9) + 0.5 + chance(1) * 0.6) * 11.1}%`, top: `${(Math.floor(place / 9) + 0.5 + chance(2) * 0.45) * 33.3}%`, translate: '-50% -50%', zIndex: Math.floor(place / 9) }}>
          <Figure className="stick w-3 sm:w-4.5" style={{ '--i': i } as CSSProperties} />
        </span>
      )
    })}
  </span>
)

/** Somebody as a figure of a board game. */
const Figure = ({ className, style }: { className: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 18 26" aria-hidden className={className} style={style} fill="currentColor" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round"><path d="M9 10.5c4 0 5.4 4.2 7 13.2a1.3 1.3 0 0 1 -1.3 1.5H3.3a1.3 1.3 0 0 1 -1.3 -1.5c1.6 -9 3 -13.2 7 -13.2z" /><circle cx="9" cy="6.2" r="5.2" /></svg>
)

/** As architects draw it: a gap in the wall, and the way of the door. */
const Door = () => (
  <span aria-hidden className="absolute -bottom-[5px] left-1/2 h-[5px] w-16 -translate-x-1/2 bg-canvas">
    <svg viewBox="0 0 64 64" className="absolute top-0 left-0 w-16 text-edge" fill="none" stroke="currentColor"><path d="M2 0V62" strokeWidth="4" /><path d="M2 62A62 62 0 0 0 64 0" strokeWidth="1.5" strokeDasharray="4 5" /></svg>
  </span>
)

function Corner({ slug, title, colour, visits, top, exercises, unseen }: Zone & ReturnType<typeof cornerIn>) {
  const nameOf = (path: string) => cards.find((card) => card.path === path)?.title ?? path.split('/').slice(2).join(' ')
  return (
    <section aria-label={title} data-note={colour} className="rise min-w-0">
      <h3 className="title text-2xl"><span className="marker">{title}</span></h3>
      {top.length ? (
        <>
          <p className="mt-3 mb-4 text-sm text-muted">What people opened most, one for each person and day</p>
          <Bars rows={top} of={Math.max(...top.map(({ count }) => count))} show={({ name }) => <Link to={name === '/interview/call' ? '/interview' : name} className="font-semibold first-letter:uppercase hover:text-accent hover:underline">{name === '/interview/call' ? 'A call with an interviewer' : nameOf(name)}</Link>} />
        </>
      ) : <p className="mt-3 text-muted">{visits ? 'People looked around here, and opened nothing yet.' : 'Nobody was here in this time.'}</p>}
      {exercises > 0 && (
        <p className="mt-6 border-t-[1.5px] border-dashed border-edge pt-4 text-sm">
          {unseen.length ? <>Nobody opened <b>{unseen.length}</b> of {exercises} exercises, for example <Link to={unseen[0]!.path} className="font-semibold underline hover:text-accent">{unseen[0]!.title}</Link>.</> : <>Somebody opened every one of the {exercises} exercises.</>}
          {' '}<Link to={`/${slug}`} className="font-semibold whitespace-nowrap underline hover:text-accent">Go there</Link>
        </p>
      )}
    </section>
  )
}
