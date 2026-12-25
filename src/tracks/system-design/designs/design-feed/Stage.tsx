import { Packet, Phone, Place, Road, share, Words } from '@/design/stage'
import { inPage, momentOf, VISIBLE, type Props } from './simulate'

const BIRDS = ['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul', 'Drongo', 'Barbet', 'Roller', 'Myna', 'Koel', 'Egret']
const COLOURS = ['blue', 'yellow', 'pink', 'green', 'violet'] as const
const nth = <T,>(list: readonly T[], n: number) => list[((n % list.length) + list.length) % list.length]!

const HEIGHT = 104
// All posts of the list as small squares. One line for each row, and dashes make the squares.
const [LEFT, TOP, CELL, COLUMNS] = [236, 116, 11.6, 30]
const squares = (from: number, to: number) => {
  let line = ''
  for (let row = Math.floor(from / COLUMNS); row * COLUMNS < to; row++) {
    const [a, b] = [Math.max(from - row * COLUMNS, 0), Math.min(to - row * COLUMNS, COLUMNS)]
    if (b > a) line += `M${LEFT + a * CELL} ${TOP + row * CELL}H${LEFT + b * CELL}`
  }
  return line
}
const Squares = ({ from, to, className }: { from: number; to: number; className: string }) => <path d={squares(from, to)} className={className} strokeWidth="9" strokeDasharray={`${CELL - 2.4} 2.4`} />

export default function Stage({ run, t, settings }: Props) {
  const { top, loaded, waited } = momentOf(run, t)
  const [from, to] = inPage(run, t)
  const first = Math.floor(top)
  const open = run.requests.find(({ at, arrives }) => at <= t && arrives > t)
  const middle = open && (open.at + open.arrives) / 2
  const news = Math.floor((t * settings.fresh) / 60)
  return (
    <>
      <Phone x={16} y={12} w={186} h={344} name="birds, birds, birds">
        {run.posts.slice(first, Math.min(first + VISIBLE + 2, loaded)).map((post, i) => {
          const place = first + i
          const again = run.twice.has(place)
          return (
            <g key={place} transform={`translate(4 ${(place - top) * HEIGHT + 4})`} data-note={nth(COLOURS, post)}>
              <rect width="162" height="96" rx="12" className={`fill-note ${again ? 'stroke-fail' : 'stroke-edge'}`} strokeWidth={again ? 4 : 1.5} />
              <path d="M58 40c8-15 30-17 40-5l17-5-11 13c-2 17-28 24-44 9l-20 7c-3 1-4-2-2-4Z" className="fill-pen" opacity="0.72" />
              <circle cx="94" cy="37" r="2" className="fill-note" />
              <Words x={12} y={85} size={14.5} className="fill-pen">{nth(BIRDS, post)}</Words>
              <Words x={150} y={85} by="end" size={12} className="fill-pen">{post < 0 ? 'new' : `No. ${post + 1}`}</Words>
              {again && <Words x={150} y={22} by="end" size={20} hand className="fill-fail">again!</Words>}
            </g>
          )
        })}
        {top + VISIBLE >= loaded && loaded < run.posts.length && (
          <g transform={`translate(85 ${loaded ? 290 : 150})`}>
            <circle r="13" fill="none" className="stroke-edge" strokeWidth="3.5" strokeDasharray="50 32" transform={`rotate(${t * 220})`} />
            {waited > 0 && <Words x={0} y={-24} by="middle" size={20} hand className="fill-fail">waiting …</Words>}
          </g>
        )}
      </Phone>

      <Road from={[210, 40]} to={[448, 40]} />
      <Place x={450} y={14} w={134} h={54} name="Server" colour={open ? 'fill-note' : 'fill-panel'} />
      {open && middle && (
        <>
          <Packet from={[214, 40]} to={[450, 40]} way={share(t, open.at, middle)} text={!open.from ? 'the first' : settings.way === 'offset' ? `from ${open.from + news}` : `after ${nth(BIRDS, open.from - 1)}`} colour="fill-panel" ink="fill-ink" />
          <Packet from={[450, 40]} to={[214, 40]} way={share(t, middle, open.arrives)} text={`${settings.page} posts`} />
        </>
      )}
      {news > 0 && <Words x={584} y={90} by="end" size={20} hand className="fill-accent">{news} new at the top</Words>}

      <Words x={LEFT} y={96} size={21} hand>{loaded} posts loaded</Words>
      <Squares from={0} to={loaded} className="stroke-faint" />
      <Squares from={from} to={to} className="stroke-accent" />
      <Squares from={first} to={Math.min(loaded, first + VISIBLE)} className="stroke-ink" />
      {[...run.twice].filter((place) => place < loaded).map((place) => <circle key={place} cx={LEFT + (place % COLUMNS) * CELL + (CELL - 2.4) / 2} cy={TOP + Math.floor(place / COLUMNS) * CELL} r="3" className="fill-fail" />)}
      {[['stroke-ink', 'on the screen'], ['stroke-accent', 'an element of the page'], ['stroke-faint', 'only data']].map(([colour, name], i) => (
        <g key={name} transform={`translate(${[236, 340, 497][i]} 378)`}>
          <path d="M0 -4h9" className={colour} strokeWidth="9" />
          <Words x={15} y={1} size={13} className="fill-muted">{name}</Words>
        </g>
      ))}
    </>
  )
}
