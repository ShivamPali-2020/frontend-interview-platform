import type { ReactNode } from 'react'
import type { Plate } from './support'

const INK = '#17161c'
/** Something in it moves while you point at it. `group` is the thing that you point at. */
const MOVE = 'transition-transform duration-500 ease-spring [transform-box:fill-box] origin-center'

const Steam = ({ d }: { d: string }) => <path d={d} strokeWidth="2.6" className="steam" />
/** The same, all the way around a plate. */
const around = (count: number, x: number, y: number, part: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => <g key={i} transform={`rotate(${(i * 360) / count} ${x} ${y})`}>{part(i)}</g>)

/** Each thing stands on the lower edge of its own box: width, height, drawing. */
const THINGS: Record<Plate['name'], [number, number, ReactNode]> = {
  Chai: [46, 58, <>
    <Steam d="M17 -3c-5 -6 5 -8 0 -15M29 -3c-5 -6 5 -8 0 -15" />
    <path d="M4 3h38l-5 50c0 4 -28 4 -28 0z" fill="#fffdf7" />
    <path d="M5.4 15h35.2l-3.7 38c0 4 -27.8 4 -27.8 0z" fill="#c98342" stroke="none" />
    <path d="M5.3 14h35.400l-.7 6.500h-34z" fill="#ecc08c" stroke="none" />
    <path d="M15 26l1.8 24M23 26v25M31 26l-1.8 24" stroke="#fff" strokeOpacity="0.55" />
    <path d="M4 3h38l-5 50c0 4 -28 4 -28 0z" />
  </>],
  Samosa: [70, 52, <>
    <path d="M3 45h64c-4 6 -14 6 -32 6s-28 0 -32 -6z" fill="#fff" />
    <g className={`${MOVE} group-hover:-translate-y-2 group-hover:-rotate-6`}>
      <path d="M35 4c4 0 6 3 8 7c6 11 13 20 18 27c3 4 1 7 -4 7h-44c-5 0 -7 -3 -4 -7c5 -7 12 -16 18 -27c2 -4 4 -7 8 -7z" fill="#efae45" />
      <path d="M35 5c-3 11 -9 24 -18 33M39 15c1 9 4 16 9 22" strokeWidth="2.2" />
      <path d="M33 33v.1M30 39v.1M39 36v.1M52 40v.1M35 25v.1" stroke="#a8641a" strokeWidth="3.2" />
    </g>
  </>],
  Coffee: [70, 62, <>
    <Steam d="M20 -2c-5 -6 5 -8 0 -15M33 -2c-5 -6 5 -8 0 -15" />
    <path d="M48 20h6c13 0 13 25 -3 25h-4" strokeWidth="9.5" />
    <path d="M48 20h6c13 0 13 25 -3 25h-4" stroke="#ffd84d" strokeWidth="4.2" />
    <path d="M4 8v38c0 9 6 14 14 14h17c8 0 14 -5 14 -14v-38z" fill="#ffd84d" />
    <ellipse cx="26.5" cy="8.5" rx="22.5" ry="5.5" fill="#6d432a" />
    <path d="M15 36h23M19.5 29v14M33.5 29v14" strokeWidth="3.8" className={`${MOVE} group-hover:-translate-y-1 group-hover:-rotate-8`} />
  </>],
  Thali: [100, 100, <g className={`${MOVE} group-hover:rotate-12`}>
    <circle cx="50" cy="50" r="48.5" fill="#e8eaf0" />
    <circle cx="50" cy="50" r="42" stroke="#a9adba" strokeWidth="2" />
    {[['#f2bd3d', 25, 37], ['#cf4f32', 50, 24], ['#6fae55', 75, 37]].map(([fill, cx, cy]) => <g key={fill}><circle cx={cx} cy={cy} r="12" fill="#fff" /><circle cx={cx} cy={cy} r="8" fill={String(fill)} stroke="none" /></g>)}
    <path d="M17 65c2 -9 9 -11 15 -10c7 -1 13 4 13 11c0 8 -7 11 -14 11s-15 -4 -14 -12z" fill="#fff" />
    <path d="M25 63l3 1M33 61l2 2M29 70l3 -1M37 68l2 1" strokeWidth="2" />
    <circle cx="67" cy="67" r="16.5" fill="#eec88d" />
    <path d="M61 62v.1M70 60v.1M74 68v.1M65 72v.1M58 69v.1" stroke="#b57d3a" strokeWidth="4.5" />
  </g>],
  Pizza: [108, 108, around(6, 54, 54, (i) => (
    <g className={i ? '' : 'transition-transform duration-500 ease-spring group-hover:translate-x-2 group-hover:-translate-y-3'}>
      <path d="M54 54V2A52 52 0 0 1 99 28z" fill="#d9944a" />
      <path d="M54 54V11A43 43 0 0 1 91.2 32.500z" fill="#ffd970" strokeWidth="1.8" />
      <circle cx="65" cy="33" r="5.8" fill="#df4a37" strokeWidth="2" />
      {i % 2 ? <path d="M74 27c5 0 8 3 8 7" stroke="#3f8a43" strokeWidth="3.6" /> : <circle cx="76" cy="29" r="2.6" strokeWidth="3" />}
    </g>
  ))],
}

type ThingsProps = { plates: readonly Plate[]; /** As large as its place allows. Without it, a glass stays smaller than a pizza. */ large?: boolean; className?: string }

/** What somebody gave, side by side on a shelf. The large things stand at the back. Whatever does not fit gets smaller. */
export function Things({ plates, large, className = 'h-28' }: ThingsProps) {
  let width = 0
  const height = large ? Math.max(...plates.map(({ name }) => THINGS[name][1])) + 4 : 112
  const places = plates.toSorted((a, b) => b.rupees - a.rupees).map(({ name }, i) => {
    const [wide, high, drawing] = THINGS[name]
    const x = i && width - wide * 0.3
    width = x + wide
    return <g key={i} transform={`translate(${x} ${height - 2 - high})`}>{drawing}</g>
  })
  return (
    <svg viewBox={`-2 0 ${width + 4} ${height}`} preserveAspectRatio="xMidYMax meet" aria-hidden className={`w-full overflow-visible ${className}`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {places}
    </svg>
  )
}
