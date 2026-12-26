import { Packet, Place, Road, Words } from '@/design/stage'
import { DAYS, OUT, signIns, STOLEN, thiefIn, WEEK, works, type Props } from './simulate'

const [LEFT, RIGHT] = [116, 586]
const x = (t: number) => LEFT + ((RIGHT - LEFT) * Math.min(WEEK, t)) / WEEK

function Ticket({ at: [ax, ay], text, dead }: { at: readonly [number, number]; text: string; dead?: boolean }) {
  return (
    <g data-note="yellow" transform={`translate(${ax} ${ay})`} opacity={dead ? 0.45 : 1}>
      <path d="M0 0h84v8a5 5 0 0 0 0 10v8H0v-8a5 5 0 0 0 0-10z" className="fill-note stroke-edge" strokeWidth="1.5" />
      <Words x={42} y={17} by="middle" size={12.5} className="fill-pen">{text}</Words>
      {dead && <path d="M-4 13h92" className="stroke-fail" strokeWidth="3" strokeLinecap="round" />}
    </g>
  )
}

export default function Stage({ run, t, settings: { renew } }: Props) {
  const { tickets, thiefOut, token } = run
  const number = tickets.findLastIndex(({ from }) => from <= t)
  const current = tickets[number]
  const signedIn = !!current && t < current.to
  const [copied, inside] = [t >= STOLEN, t >= STOLEN && t < thiefOut]
  const beat = (t / 2) % 1
  const name = (i: number) => (token ? 'Anna, until …' : `no. ${7301 + ((i * 1873) % 2000)}`)
  const held = tickets.findLastIndex(({ from }) => from <= STOLEN)
  return (
    <>
      <Road from={[164, 86]} to={[222, 86]} />
      <Road from={[436, 86]} to={[378, 86]} />
      <Place x={14} y={24} w={150} h={122} name="Anna">
        {signedIn ? <Ticket at={[33, 42]} text={name(number)} /> : <Words x={75} y={62} by="middle" size={13} className="fill-muted">signed out</Words>}
        <Words x={75} y={96} by="middle" size={18} hand className="fill-muted">{works(t) ? 'at work' : 'not at her desk'}</Words>
      </Place>
      <Place x={222} y={24} w={156} h={122} name="Server">
        {token ? (
          <>
            <Words x={78} y={52} by="middle" size={12.5} className="fill-muted">remembers nobody</Words>
            <Words x={78} y={74} by="middle" size={13}>signature right?</Words>
            <Words x={78} y={92} by="middle" size={13}>date right?</Words>
            {renew && <Words x={78} y={112} by="middle" size={12} className="fill-pass">{t >= OUT && t < 47 ? 'renewal: taken back' : 'renews quietly'}</Words>}
          </>
        ) : (
          <>
            <Words x={78} y={48} by="middle" size={12.5} className="fill-muted">looks it up</Words>
            <rect x="14" y="58" width="128" height="50" rx="7" className="fill-raised" />
            {signedIn ? <Words x={78} y={88} by="middle" size={13}>{name(number)} = Anna</Words> : <Words x={78} y={88} by="middle" size={13} className="fill-muted">nobody</Words>}
          </>
        )}
      </Place>
      <Place x={436} y={24} w={150} h={122} name="Somebody">
        {copied ? <Ticket at={[33, 42]} text={name(held)} dead={!inside} /> : <Words x={75} y={62} by="middle" size={13} className="fill-muted">has nothing</Words>}
        {copied && <Words x={75} y={98} by="middle" size={20} hand className={inside ? 'fill-fail' : 'fill-pass'}>{inside ? 'is in!' : 'stays outside'}</Words>}
      </Place>
      {works(t) && signedIn && <Packet from={[164, 86]} to={[222, 86]} way={beat} />}
      {inside && <Packet from={[436, 86]} to={[378, 86]} way={beat} colour="fill-fail" />}

      {DAYS.map((day, i) => <Words key={day} x={x(Math.max(0, i * 24 - 9) + (i ? 12 : 7))} y={392} by="middle" size={13} className="fill-muted">{day}</Words>)}
      {DAYS.slice(1).map((day, i) => <path key={day} d={`M${x((i + 1) * 24 - 9)} 196V376`} className="stroke-edge" strokeWidth="1" opacity="0.2" />)}
      {[['Anna works', 214], ['Password', 258], ['Her ticket', 302], ['The thief', 346]].map(([row, y]) => <Words key={row} x={14} y={Number(y) + 5} size={13.5}>{row}</Words>)}
      {[0, 1, 2, 3, 4].map((day) => t > day * 24 && <rect key={day} x={x(day * 24)} y="206" width={x(Math.min(t, day * 24 + 8)) - x(day * 24)} height="14" rx="4" className="fill-ink" opacity="0.35" />)}
      {tickets.filter(({ from }) => from <= t).map(({ from, to, typed }, i) => (
        <g key={i} data-note="yellow">
          <rect x={x(from)} y="294" width={Math.max(1.4, x(Math.min(t, to)) - x(from) - 0.6)} height="15" rx={to - from > 2 ? 4 : 0} className="fill-note" />
          {typed && <path d={`M${x(from) + 1} 249v17`} className="stroke-accent" strokeWidth="2.4" strokeLinecap="round" />}
        </g>
      ))}
      {copied && <rect x={x(STOLEN)} y="338" width={x(Math.min(t, thiefOut)) - x(STOLEN)} height="15" rx="4" className="fill-fail" />}
      {copied && <path d={`M${x(STOLEN)} 196V376`} className="stroke-fail" strokeWidth="2" strokeDasharray="4 5" />}
      {t >= OUT && <path d={`M${x(OUT)} 196V376`} className="stroke-accent" strokeWidth="2" strokeDasharray="4 5" />}
      {copied && <Words x={x(STOLEN) - 5} y={184} by="end" size={18} hand className="fill-fail">copied</Words>}
      {t >= OUT && <Words x={x(OUT) + 3} y={184} size={18} hand className="fill-accent">“Sign out everywhere”</Words>}
      {signIns(run, t) > 20 && <Words x={586} y={244} by="end" size={18} hand className="fill-fail">again? really?</Words>}
      {thiefIn(run, t) > OUT - STOLEN + 0.5 && <Words x={586} y={334} by="end" size={18} hand className="fill-fail">the button did nothing</Words>}
    </>
  )
}
