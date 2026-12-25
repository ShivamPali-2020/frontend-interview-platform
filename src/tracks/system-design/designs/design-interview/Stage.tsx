import { range } from '@/design/timing'
import { mix, Packet, share, Words } from '@/design/stage'
import { notesAt, partAt, TIME, type Props, type Stop } from './simulate'

const BOXES = [['Page', 34, 62], ['CDN', 162, 62], ['Server', 290, 62], ['Own copy', 34, 172], ['Stops', 162, 172], ['Buses', 290, 172]] as const
const WIRES = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5]] as const
const [W, H] = [96, 42]
const middle = (i: number) => [BOXES[i]![1] + W / 2, BOXES[i]![2] + H / 2] as const
/** Which boxes one looks at more closely, one after the other. */
const DEEP = [3, 2, 1, 5]

/** The name, the colour, and what one says at this stop. */
const STOPS: Record<Stop, [name: string, colour: string, words: string]> = {
  Ask: ['Ask', 'yellow', '“Who uses it, and where?”'],
  Count: ['Count', 'orange', '“How many is that in a second?”'],
  Draw: ['Draw', 'blue', '“Here is the page, and here …”'],
  Again: ['Again', 'pink', '“Oh. Then I have to draw it again.”'],
  Follow: ['Follow', 'teal', '“Somebody opens the page. Then …”'],
  Dig: ['Dig', 'violet', '“Let us look into this one.”'],
  Change: ['Surprise', 'pink', '“And now, half of them have no network.”'],
  Break: ['Break', 'orange', '“What if the server is down?”'],
  Close: ['Close', 'green', '“The price of this design is …”'],
}
const x = (minute: number) => 14 + (minute / TIME) * 572

export default function Stage({ run, t, settings }: Props) {
  const now = partAt(run, t)
  const find = (stop: Stop) => run.parts.find((part) => part.stop === stop)
  const [draw, again, change] = [find('Draw'), find('Again'), find('Change')]
  const progress = now ? share(t, now.at, now.until) : 0
  const isWrong = now?.stop === 'Again' && progress < 0.35
  const boxes = now?.stop === 'Again' && !isWrong ? Math.ceil(share(progress, 0.35, 1) * 6) : draw ? Math.ceil(share(t, draw.at, draw.until) * 6) : 0
  const isNew = again && t > mix(again.at, again.until, 0.35)
  // Whoever draws for too long, draws things that nobody needs.
  const extra = draw && !isNew ? Math.max(0, Math.min(settings.draw, t - draw.at) - 12) : 0
  const digs = run.parts.filter(({ stop }) => stop === 'Dig')
  const deep = now?.stop === 'Dig' ? DEEP[digs.indexOf(now)]! : undefined
  const isDown = now?.stop === 'Break'
  const walk = [0, 1, 2, 5]
  const step = now?.stop === 'Follow' ? progress * 3 : -1
  const looksAt = now?.stop === 'Draw' || now?.stop === 'Again' ? Math.max(0, boxes - 1) : now?.stop === 'Follow' ? walk[Math.min(3, Math.floor(step) + 1)]! : deep ?? (isDown ? 2 : 0)
  const [youX, youY] = now ? middle(looksAt) : [210, 150]
  return (
    <>
      <rect x="14" y="14" width="392" height="230" rx="10" className="fill-panel stroke-edge" strokeWidth="2.5" />
      {range(9 * 5).map((i) => <circle key={i} cx={34 + (i % 9) * 44} cy={34 + Math.floor(i / 9) * 48} r="1.3" className="fill-faint" opacity="0.5" />)}
      {!boxes && !isWrong && <Words x={210} y={136} by="middle" size={24} hand className="fill-muted">a blank board</Words>}
      {WIRES.filter(([from, to]) => from < boxes && to < boxes).map(([from, to]) => {
        const [[ax, ay], [bx, by]] = [middle(from), middle(to)]
        return <path key={`${from}${to}`} d={`M${ax} ${ay}L${bx} ${by}`} className={isDown && (from === 2 || to === 2) ? 'stroke-fail' : 'stroke-edge'} strokeWidth="2" strokeDasharray={isDown && (from === 2 || to === 2) ? '4 6' : undefined} />
      })}
      {BOXES.slice(0, isWrong ? 6 : boxes).map(([name, left, top], i) => (
        <g key={name} data-note={isNew ? 'green' : 'blue'}>
          <rect x={left} y={top} width={W} height={H} rx="9" className={`stroke-edge ${isDown && i === 2 ? 'fill-fail' : isDown && i === 3 ? 'fill-accent' : 'fill-note'}`} strokeWidth={i === deep ? 4 : 2} opacity={isWrong ? 0.4 : 1} />
          <Words x={left + W / 2} y={top + 27} by="middle" size={15} className={isDown && (i === 2 || i === 3) ? 'fill-canvas' : 'fill-pen'}>{name}</Words>
        </g>
      ))}
      {isWrong && <path d="M40 60L384 216M384 60L40 216" className="stroke-fail" strokeWidth="5" strokeLinecap="round" />}
      {range(Math.floor(extra * 1.5)).map((i) => (
        <g key={i} transform={`translate(${30 + ((i * 89) % 330)} ${112 + ((i * 37) % 46)}) rotate(${((i * 13) % 14) - 7})`}>
          <rect width="44" height="15" rx="4" className="fill-raised stroke-line" strokeWidth="1.5" />
          <path d="M6 8H34" className="stroke-line" strokeWidth="2" />
        </g>
      ))}
      {deep !== undefined && (
        // Under the glass, one box becomes a drawing of its own.
        <g transform={`translate(${middle(deep)[0]} ${middle(deep)[1]})`}>
          <circle r={mix(30, 50, Math.min(1, progress * 4))} className="fill-panel stroke-accent" strokeWidth="4" />
          <path d="M36 36L58 58" className="stroke-accent" strokeWidth="8" strokeLinecap="round" />
          <Words x={0} y={-16} by="middle" size={14}>{BOXES[deep]![0]}</Words>
          {range(Math.ceil(progress * 4)).map((i) => <path key={i} d={`M${-26 + (i % 2) * 6} ${-4 + i * 11}h${46 - (i % 3) * 9}`} className="stroke-ink" strokeWidth="2.5" strokeLinecap="round" />)}
        </g>
      )}
      {step >= 0 && step < 3 && <Packet from={middle(walk[Math.floor(step)]!)} to={middle(walk[Math.floor(step) + 1]!)} way={Math.max(0.01, step % 1)} text="when?" />}
      {change && t > change.at + 0.5 && (
        <g data-note="pink" transform="rotate(-4 330 128)">
          <rect x="272" y="112" width="122" height="34" className="fill-note" />
          <Words x={333} y={135} by="middle" size={20} hand className="fill-pen">no network!</Words>
        </g>
      )}
      {now && now.stop !== 'Ask' && now.stop !== 'Count' && <Cursor x={youX + 26 + Math.sin(t * 3) * 5} y={youY + 14 + Math.cos(t * 2) * 4} name="You" colour="fill-accent" />}

      <g data-note="yellow">
        <rect x="424" y="14" width="162" height="230" rx="4" className="fill-note" opacity="0.55" />
        <Words x={505} y={36} by="middle" size={18} hand className="fill-ink">interviewer’s notes</Words>
        {range(9).map((i) => <path key={i} d={`M432 ${64 + i * 22}H578`} className="stroke-line" strokeWidth="1" />)}
      </g>
      {notesAt(run, t).slice(-9).map(({ text, good }, i) => (
        <g key={i}>
          <Words x={432} y={60 + i * 22} size={16} className={good ? 'fill-pass' : 'fill-fail'}>{good ? '+' : '–'}</Words>
          <Words x={445} y={60 + i * 22} size={16} hand className={good ? 'fill-ink' : 'fill-fail'}>{text}</Words>
        </g>
      ))}

      <Words x={300} y={282} by="middle" size={25} hand className={now?.stop === 'Change' || now?.stop === 'Again' ? 'fill-fail' : 'fill-ink'}>
        {now ? STOPS[now.stop][2] : t >= TIME ? (run.finished > TIME ? '“Sorry, our time is over.”' : '“Thank you. That was clear.”') : '…'}
      </Words>
      {run.parts.map(({ stop, at, until }) => (
        <g key={at} data-note={STOPS[stop][1]}>
          <rect x={x(at) + 1} y="306" width={x(until) - x(at) - 2} height="40" rx="6" className="fill-note stroke-edge" strokeWidth="1.5" opacity={t < at ? 0.35 : 1} />
          {until - at >= 2.6 && <Words x={(x(at) + x(until)) / 2} y={331} by="middle" size={until - at < 4 ? 11.5 : 14} className="fill-pen">{STOPS[stop][0]}</Words>}
        </g>
      ))}
      <path d="M14 356H586" className="stroke-line" strokeWidth="2" />
      {range(10).map((i) => (
        <g key={i}>
          <path d={`M${x(i * 5)} 352v8`} className="stroke-line" strokeWidth="2" />
          <Words x={x(i * 5)} y={380} by={i ? (i === 9 ? 'end' : 'middle') : 'start'} size={14} className="fill-muted">{i * 5}</Words>
        </g>
      ))}
      <path d={`M${x(Math.min(TIME, t))} 298V362`} className="stroke-accent" strokeWidth="3" strokeLinecap="round" />
    </>
  )
}

const Cursor = ({ x, y, name, colour }: { x: number; y: number; name: string; colour: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0L5 17 9.5 10 18 8.5Z" className={colour} />
    <rect x="13" y="13" width={name.length * 8 + 14} height="20" rx="6" className={colour} />
    <Words x={20} y={27.5} size={13} className="fill-canvas">{name}</Words>
  </g>
)
