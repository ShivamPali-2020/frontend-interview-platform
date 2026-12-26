import { Phone, Words } from '@/design/stage'
import type { Props } from './simulate'

const [LEFT, WIDE, TOP, DEEP] = [104, 306, 40, 326]
const COLOURS = { list: 'yellow', row: 'blue', parcel: 'pink', all: 'green' } as const
/** So many orders fit on the phone. */
const FIT = 6

export default function Stage({ run: { asks, end, readable, rowAt, parcelAt, rows }, t }: Props) {
  const tall = Math.min(26, DEEP / asks.length)
  const x = (ms: number) => LEFT + (WIDE * ms) / end
  const waits = t < Math.min(readable, rowAt(0))
  return (
    <>
      <Words x={14} y={24} size={20} hand className="fill-muted">Every bar is a question and its answer</Words>
      {asks.map(({ name, kind, from, to, waited }, i) => {
        const y = TOP + i * tall
        return (
          <g key={i} data-note={COLOURS[kind]} opacity={t >= from - waited ? 1 : 0.3}>
            {(tall > 13 || kind !== 'row') && <Words x={LEFT - 9} y={y + tall / 2 + 4} by="end" size={12.5}>{name}</Words>}
            {waited > 0 && t > from - waited && <path d={`M${x(from - waited)} ${y + tall / 2}H${x(Math.min(t, from))}`} className="stroke-edge" strokeWidth="1.5" strokeDasharray="2 4" opacity="0.5" />}
            {t > from && <rect x={x(from)} y={y + tall * 0.14} width={x(Math.min(t, to)) - x(from)} height={tall * 0.72} rx={Math.min(6, tall * 0.3)} className="fill-note stroke-edge" strokeWidth="1.2" />}
          </g>
        )
      })}
      <path d={`M${x(t)} ${TOP - 4}V${TOP + DEEP + 4}`} className="stroke-accent" strokeWidth="2" />
      <Words x={x(t) + (t > end / 2 ? -6 : 6)} y={TOP + DEEP + 18} by={t > end / 2 ? 'end' : 'start'} size={13} className="fill-accent">{(t / 1000).toFixed(1)} s</Words>

      <Phone x={432} y={14} w={156} h={330} name={waits ? 'nothing to read' : t < parcelAt ? 'they can read' : 'complete'}>
        <Words x={2} y={22} size={18} className="title fill-ink">My orders</Words>
        <g data-note="pink">
          <rect x="0" y="34" width="140" height="42" rx="9" className={t >= parcelAt ? 'fill-note' : 'fill-raised'} />
          {t >= parcelAt ? <Words x={10} y={60} size={13} className="fill-pen">Your parcel: here at 5</Words> : <rect x="10" y="51" width="84" height="8" rx="4" className="fill-ink" opacity="0.15" />}
        </g>
        {Array.from({ length: Math.min(FIT, rows) }, (_, row) => {
          const [y, there] = [86 + row * 32, t >= rowAt(row)]
          return (
            <g key={row} data-note="blue">
              <rect x="0" y={y} width="26" height="24" rx="6" className={there ? 'fill-note' : 'fill-raised'} />
              {there ? <Words x={36} y={y + 17} size={13}>Order {row + 1}</Words> : <rect x="36" y={y + 8} width="70" height="8" rx="4" className="fill-ink" opacity="0.15" />}
            </g>
          )
        })}
        {rows > FIT && <Words x={2} y={296} size={13} className="fill-muted">and {rows - FIT} more</Words>}
      </Phone>
    </>
  )
}
