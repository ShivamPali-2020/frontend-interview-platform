import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import type { Colour } from '@/lib/registry'
import { useCalm } from './look'

type Vars = CSSProperties & Record<`--${string}`, string | number>

/** The same text always gives the same small angle, so that a board looks handmade and stays the same. */
export const tiltOf = (text: string) => ([...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7) % 9) / 2.5 - 1.6

type NoteProps = { to?: string; colour?: Colour; tilt?: number; index?: number; className?: string; children: ReactNode }

/** A sticky note. With `to`, it straightens, lifts and folds its corner when you point at it. */
export function Note({ to, colour, tilt = 0, index = 0, className = '', children }: NoteProps) {
  const style: Vars = { '--tilt': `${tilt}deg`, '--i': index }
  if (!to) return <div data-note={colour} className={`note stick ${className}`} style={style}>{children}</div>
  return <Link to={to} data-note={colour} className={`note note-link stick ${className}`} style={style}>{children}</Link>
}

/** An area of the board with a name on its upper edge. */
export const Frame = ({ name, id, className = '', children }: { name: string; id?: string; className?: string; children: ReactNode }) => (
  <section id={id} aria-label={name} className={`relative rounded-3xl border-[1.5px] border-dashed border-edge px-4 pt-9 pb-7 sm:px-7 ${className}`}>
    <h2 className="hand absolute -top-4 left-6 bg-canvas px-2 text-2xl text-accent">{name}</h2>
    {children}
  </section>
)

/** The frame that a drawing tool puts around what you selected. */
export const Selected = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`selected ${className}`}>
    <i aria-hidden /><i aria-hidden /><i aria-hidden /><i aria-hidden />
    {children}
  </div>
)

export const CURSORS = { You: '#7759f7', Friend: '#0a7d5d', Interviewer: '#c93066' }

/** The arrow of somebody on the board, with their name. */
export const Pointer = ({ name, colour }: { name: string; colour: string }) => (
  <span aria-hidden className="pointer-events-none block w-max text-sm font-bold">
    <svg viewBox="0 0 22 24" className="block w-[22px]"><path d="M2 2l17 8-7.5 2.6L8 20z" fill={colour} stroke="#fff" strokeWidth="1.5" /></svg>
    <span className="-mt-0.5 ml-3.5 inline-block rounded-[4px_12px_12px_12px] px-2.5 py-0.5 text-white" style={{ background: colour }}>{name}</span>
  </span>
)

/** Lines that a pen draws one after the other. */
export const Drawn = ({ paths, delay = 0, width = 3, ...svg }: { paths: string[]; delay?: number; width?: number; viewBox: string; className?: string }) => {
  const calm = useCalm()
  return (
    <svg aria-hidden fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" {...svg}>
      {paths.map((d, i) => (
        <motion.path key={d} d={d} initial={calm ? false : { pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: delay + i * 0.22, duration: 0.4, ease: 'easeOut', opacity: { duration: 0.01, delay: delay + i * 0.22 } }} />
      ))}
    </svg>
  )
}

/** An arrow by hand. */
export const Arrow = ({ className = 'w-20', delay = 0.4 }: { className?: string; delay?: number }) => (
  <Drawn viewBox="0 0 100 50" className={className} delay={delay} paths={['M4 14C26 44 62 46 92 22', 'M76 18L93 21L88 38']} />
)

export const Tick = ({ className = 'size-5', delay = 0 }) => <Drawn viewBox="0 0 25 24" className={className} delay={delay} paths={['M4 13L9.5 19L21 4']} />
export const Cross = ({ className = 'size-5', delay = 0 }) => <Drawn viewBox="0 0 25 24" className={className} delay={delay} paths={['M5 5L19 19', 'M19 5L5 19']} />

/** Days in a row, counted as on a wall: four strokes, and the fifth across. */
export function Tally({ count, className = '' }: { count: number; className?: string }) {
  const groups = Array.from({ length: Math.ceil(count / 5) }, (_, i) => Math.min(5, count - i * 5))
  return (
    <span role="img" aria-label={`${count} ${count === 1 ? 'day' : 'days'} in a row`} className={`flex flex-wrap gap-x-2 gap-y-1 ${className}`}>
      {groups.map((size, i) => (
        <Drawn key={i} viewBox="0 0 46 40" width={3.5} delay={i * 0.3} className="h-9" paths={['M6 6L5 34', 'M16 5L16 35', 'M26 6L25 34', 'M36 5L37 34', 'M1 28L45 11'].slice(0, size)} />
      ))}
    </span>
  )
}

const SCRAPS = ['#ffd84d', '#7b5cff', '#ffb8d2', '#a7e58f', '#8fc6ff', '#ff8a5c']

/** A rubber stamp comes down, and scraps of paper fly. */
export function Stamp({ children, scraps = true, className = 'relative' }: { children: ReactNode; scraps?: boolean; className?: string }) {
  const calm = useCalm()
  return (
    <span aria-hidden className={`pointer-events-none block w-fit ${className}`}>
      <motion.span
        className="block rounded-xl border-4 border-double border-current px-5 py-1.5 text-3xl font-black tracking-wide uppercase"
        initial={calm ? false : { scale: 3, opacity: 0, rotate: -22 }}
        animate={{ scale: 1, opacity: 1, rotate: -9 }}
        transition={{ type: 'spring', stiffness: 520, damping: 24, mass: 0.9 }}
      >
        {children}
      </motion.span>
      {scraps && !calm && Array.from({ length: 34 }, (_, i) => {
        const angle = (i / 34) * Math.PI * 2 + (i % 3) * 0.2
        const reach = 90 + ((i * 53) % 150)
        return (
          <motion.span
            key={i}
            className="absolute top-1/2 left-1/2 block rounded-[2px]"
            style={{ width: 7 + (i % 3) * 4, height: 9 + (i % 2) * 5, background: SCRAPS[i % SCRAPS.length] }}
            initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
            animate={{ x: Math.cos(angle) * reach, y: [0, Math.sin(angle) * reach - 30, Math.sin(angle) * reach + 150], opacity: [0, 1, 1, 0], rotate: 220 + ((i * 97) % 500), rotateX: 540 }}
            transition={{ duration: 1.9, delay: 0.14, ease: [0.12, 0.7, 0.4, 1] }}
          />
        )
      })}
    </span>
  )
}

/** A yellow note with a barbell. It lifts when you point at it. */
export const Logo = ({ className = 'size-9' }: { className?: string }) => (
  <svg viewBox="0 0 30 30" aria-hidden className={`overflow-visible ${className}`}>
    <rect width="30" height="30" rx="8" fill="#ffd84d" />
    <path d="M7 15h16M9 9v12M21 9v12" stroke="#17161c" strokeWidth="3" strokeLinecap="round" className="transition-transform duration-500 ease-spring group-hover:-translate-y-1.5 group-hover:-rotate-6" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
  </svg>
)
