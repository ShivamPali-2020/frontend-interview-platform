import { mix, Words } from '@/design/stage'
import { GOOD, type Props, type Vitals } from './simulate'

const [LEFT, RIGHT] = [118, 584]
/** So many dots fit on top of each other. */
const TALL = 13
const ROWS: { name: keyof Vitals; asks: [string, string]; poor: number; to: number; show: (n: number) => string }[] = [
  { name: 'lcp', asks: ['When do I', 'see it?'], poor: 4000, to: 9000, show: (n) => `${n / 1000} s` },
  { name: 'inp', asks: ['Does it', 'react?'], poor: 500, to: 800, show: (n) => `${n} ms` },
  { name: 'cls', asks: ['Does it', 'hold still?'], poor: 0.25, to: 0.4, show: String },
]

export default function Stage({ run: { visits, laptop, upTo }, t }: Props) {
  return ROWS.map(({ name, asks, poor, to, show }, row) => {
    const floor = 112 + row * 128
    const x = (value: number) => mix(LEFT, RIGHT, Math.min(1, value / to))
    const good = GOOD[name]
    const piles: Record<number, number> = {}
    const place = upTo(t, name)
    return (
      <g key={name}>
        <Words x={12} y={floor - 58} size={19} className="title fill-ink">{name.toUpperCase()}</Words>
        {asks.map((line, i) => <Words key={line} x={12} y={floor - 38 + i * 17} size={17} hand className="fill-muted">{line}</Words>)}
        <rect x={LEFT} y={floor - 92} width={x(good) - LEFT} height="92" className="fill-pass" opacity="0.13" />
        <rect x={x(poor)} y={floor - 92} width={RIGHT - x(poor)} height="92" className="fill-fail" opacity="0.11" />
        <path d={`M${LEFT} ${floor}H${RIGHT}`} className="stroke-edge" strokeWidth="2" strokeLinecap="round" />
        {[good, poor].map((value) => <Words key={value} x={x(value)} y={floor + 15} by="middle" size={12} className="fill-muted">{show(value)}</Words>)}
        {/* One dot is one visit. */}
        {visits.slice(0, Math.floor(t)).map((visit, i) => {
          // A full pile goes on beside it, once to the right and once to the left.
          let pile = Math.floor(x(visit[name]) / 8)
          for (let step = 1; (piles[pile] ?? 0) >= TALL || pile * 8 + 4 < LEFT; step++) pile += step % 2 ? step : -step
          const height = (piles[pile] = (piles[pile] ?? 0) + 1)
          return <circle key={i} cx={Math.min(RIGHT - 4, pile * 8 + 4)} cy={floor + 3 - height * 6.6} r="3.1" className={visit[name] <= good ? 'fill-pass' : visit[name] > poor ? 'fill-fail' : 'fill-ink'} opacity={visit[name] <= good || visit[name] > poor ? 0.9 : 0.45} />
        })}
        <path d={`M${x(laptop[name])} ${floor + 2}l-5 9h10z`} className="fill-accent" />
        {row === 0 && <Words x={x(laptop[name]) - 9} y={floor + 15} size={17} by="end" hand className="fill-accent">your laptop</Words>}
        {t >= 4 && (
          <>
            <path d={`M${x(place)} ${floor}V${floor - 92}`} className="stroke-accent" strokeWidth="2.5" />
            <Words x={x(place) + (x(place) > 480 ? -7 : 7)} y={floor - 97} by={x(place) > 480 ? 'end' : 'start'} size={18} hand className="fill-accent">{name === 'cls' ? '75 of 100 are calmer' : '75 of 100 are quicker'}</Words>
          </>
        )}
      </g>
    )
  })
}
