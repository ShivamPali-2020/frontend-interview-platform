import type { ReactNode } from 'react'

// The parts of a simulator. Its stage is 600 by 400, and it is drawn anew at every moment.

type Point = readonly [x: number, y: number]

export const mix = (from: number, to: number, share: number) => from + (to - from) * share
/** How much of the time between two moments is over at `t`, from 0 to 1. */
export const share = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from || 1)))

type WordsProps = { x: number; y: number; size?: number; by?: 'start' | 'middle' | 'end'; hand?: boolean; className?: string; children: ReactNode }

export const Words = ({ x, y, size = 15, by = 'start', hand, className = 'fill-ink', children }: WordsProps) => (
  <text x={x} y={y} textAnchor={by} fontSize={size} className={`${hand ? 'hand' : 'font-semibold'} ${className}`}>{children}</text>
)

type PhoneProps = { x: number; y: number; w?: number; h?: number; name?: string; dark?: boolean; children?: ReactNode }

/** Its screen begins at 0,0 and is 16 narrower and 30 lower than the phone. What does not fit is cut off. */
export const Phone = ({ x, y, w = 140, h = 260, name, dark, children }: PhoneProps) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx="20" className={`stroke-edge ${dark ? 'fill-raised' : 'fill-panel'}`} strokeWidth="2.5" />
    <path d={`M${w / 2 - 14} 11h28`} className="stroke-edge" strokeWidth="4" strokeLinecap="round" opacity="0.35" />
    <svg x="8" y="20" width={w - 16} height={h - 30}>{children}</svg>
    {name && <Words x={w / 2} y={h + 24} by="middle" size={22} hand>{name}</Words>}
  </g>
)

type PlaceProps = { x: number; y: number; w?: number; h?: number; name: string; colour?: string; children?: ReactNode }

/** A box of a design, such as a server. Its inside begins below the name. */
export const Place = ({ x, y, w = 140, h = 58, name, colour = 'fill-panel', children }: PlaceProps) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx="13" className={`stroke-edge ${colour}`} strokeWidth="2.5" />
    <Words x={w / 2} y={children ? 24 : h / 2 + 6} by="middle" size={16} className={colour === 'fill-panel' ? 'fill-ink' : 'fill-pen'}>{name}</Words>
    {children}
  </g>
)

/** The way between two places. */
export const Road = ({ from: [ax, ay], to: [bx, by], broken }: { from: Point; to: Point; broken?: boolean }) => (
  <path d={`M${ax} ${ay}L${bx} ${by}`} className={broken ? 'stroke-fail' : 'stroke-edge'} strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" opacity={broken ? 0.9 : 0.55} />
)

type PacketProps = { from: Point; to: Point; /** How far it is, from 0 to 1. */ way: number; text?: string; colour?: string; ink?: string; /** It never arrives: on half of the way, it falls. */ lost?: boolean }

/** Something that travels. Outside of its time, it is not there. */
export function Packet({ from, to, way, text = '', colour = 'fill-note', ink = 'fill-pen', lost }: PacketProps) {
  if (way <= 0 || way >= 1) return null
  const fall = lost ? Math.max(0, way - 0.5) * 2 : 0
  const at = lost ? Math.min(way, 0.5) : way
  const w = Math.max(16, text.length * 7.4 + 14)
  return (
    <g transform={`translate(${mix(from[0], to[0], at)} ${mix(from[1], to[1], at) + fall * fall * 90}) rotate(${fall * 50})`} opacity={1 - fall}>
      <rect x={-w / 2} y={text ? -11 : -8} width={w} height={text ? 22 : 16} rx={text ? 11 : 8} className={`stroke-edge ${colour}`} strokeWidth="1.5" />
      {text && <Words x={0} y={4.5} by="middle" size={12.5} className={ink}>{text}</Words>}
    </g>
  )
}

/** Something small that fills up, such as a queue or a battery. */
export const Gauge = ({ x, y, w = 100, h = 10, full, colour = 'fill-note' }: { x: number; y: number; w?: number; h?: number; full: number; colour?: string }) => (
  <g>
    <rect x={x} y={y} width={w * Math.max(0, Math.min(1, full))} height={h} rx={h / 2} className={colour} />
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="none" className="stroke-edge" strokeWidth="1.5" />
  </g>
)
