import { range } from '@/design/timing'
import { Words } from '@/design/stage'
import { at, insideOf, ROOM, SEATS, type Props } from './simulate'

/** What one dot stands for. */
const [OUTSIDE, INSIDE, CELL] = [5000, 1000, 200]
const [COLUMNS, WIDE] = [15, 20]
const show = (n: number) => Math.round(n).toLocaleString('en')

export default function Stage({ run, t, settings }: Props) {
  const now = at(run, t)
  const inside = insideOf(now)
  const isSlow = inside > ROOM
  const isOver = t >= run.soldOut
  const colourOf = (i: number) => (i * CELL < now.sold ? 'fill-accent' : i * CELL < now.sold + now.held ? 'fill-note' : 'fill-raised')
  return (
    <>
      <Words x={14} y={28} size={21} hand>{now.outside >= 1 ? `${show(now.outside)} wait outside` : 'nobody waits outside'}</Words>
      {range(Math.ceil(now.outside / OUTSIDE)).map((i) => (
        // A crowd does not stand in rows.
        <circle key={i} cx={196 - Math.floor(i / 20) * 12 + Math.sin(i * 7 + t * 2) * 1.6} cy={50 + (i % 20) * 12.4 + Math.cos(i * 5 + t * 2) * 1.6} r="4" className="fill-muted" opacity="0.75" />
      ))}
      {!now.outside && !settings.room && t > 0.1 && <Words x={104} y={176} by="middle" size={20} hand className="fill-muted">everybody runs in</Words>}

      <rect x="222" y="40" width="152" height="262" rx="13" className={now.down || isSlow ? 'fill-panel stroke-fail' : 'fill-panel stroke-edge'} strokeWidth="2.5" />
      {/* The door. Without a waiting room, there is only a hole in the wall. */}
      <path d={settings.room ? 'M222 156V186' : 'M222 86V256'} className="stroke-panel" strokeWidth="6" />
      {settings.room && <path d={now.outside && !isOver ? 'M222 156l-16 -14M222 186l-16 14' : 'M222 156V186'} className="stroke-edge" strokeWidth="4" strokeLinecap="round" />}
      <Words x={298} y={28} by="middle" size={16}>The shop</Words>
      {range(Math.min(COLUMNS * 9, Math.ceil(inside / INSIDE))).map((i) => (
        <circle key={i} cx={238 + (i % 11) * 12} cy={60 + Math.floor(i / 11) * 13} r="4.5" className={isSlow ? 'fill-fail' : i * INSIDE < now.choosing ? 'fill-ink' : 'fill-note stroke-edge'} strokeWidth="1" />
      ))}
      <Words x={298} y={262} by="middle" size={24} className={`title ${isSlow ? 'fill-fail' : 'fill-ink'}`}>{show(inside)}</Words>
      <Words x={298} y={286} by="middle" size={18} hand className={isSlow ? 'fill-fail' : 'fill-muted'}>{now.down ? 'and nothing works' : isSlow ? 'and it is slow' : 'choose and pay'}</Words>
      {now.down && (
        <g transform="rotate(-8 298 170)">
          <rect x="222" y="148" width="152" height="42" rx="8" className="fill-fail" />
          <Words x={298} y={176} by="middle" size={23} hand className="fill-canvas">The shop is down</Words>
        </g>
      )}

      <Words x={488} y={28} by="middle" size={16}>The hall</Words>
      <path d="M430 46Q488 60 546 46" fill="none" className="stroke-edge" strokeWidth="5" strokeLinecap="round" />
      {range(SEATS / CELL).map((i) => {
        const [column, row] = [i % WIDE, Math.floor(i / WIDE)]
        return <rect key={i} x={394 + column * 9.6} y={72 + row * 11 + Math.abs(column - 9.5) ** 2 * -0.12 + 6} width="7.6" height="8.4" rx="2" className={colourOf(i)} />
      })}
      {isOver && (
        <g transform="rotate(-6 488 130)">
          <rect x="428" y="110" width="120" height="42" rx="8" className="fill-ink" />
          <Words x={488} y={138} by="middle" size={25} hand className="fill-canvas">Sold out</Words>
        </g>
      )}
      {([['fill-accent', 'sold', now.sold], ['fill-note', 'held', now.held], ['fill-raised', 'free', SEATS - now.sold - now.held]] as const).map(([colour, name, count], i) => (
        <g key={name} transform={`translate(396 ${222 + i * 25})`}>
          <rect y="-11" width="13" height="13" rx="3" className={`${colour} stroke-edge`} strokeWidth="1" />
          <Words x={22} y={0} size={15}>{name}</Words>
          <Words x={186} y={0} by="end" size={16} className="title fill-ink">{show(Math.max(0, count))}</Words>
        </g>
      ))}

      <path d="M14 326H586" className="stroke-line" strokeWidth="1.5" />
      {([['lost their seat while paying', now.thrown], ['paid twice', now.twice]] as const).map(([name, count], i) => (
        <g key={name} transform={`translate(${[14, 396][i]} 362)`}>
          <Words x={0} y={0} size={26} className={`title ${count >= 0.5 ? 'fill-fail' : 'fill-ink'}`}>{show(count)}</Words>
          <Words x={show(count).length * 14 + 14} y={-2} size={20} hand className="fill-muted">{name}</Words>
        </g>
      ))}
    </>
  )
}
