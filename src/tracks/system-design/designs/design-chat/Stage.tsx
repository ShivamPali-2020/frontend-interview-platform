import { Packet, Phone, Place, Road, share, Words } from '@/design/stage'
import { MESSAGES, readBy, TUNNEL, type Props, type Trip } from './simulate'

const EDGE = { doctor: 182, patient: 418 }
const edgeOf = (place: Trip['from'], other: Trip['from']) => (place === 'server' ? (other === 'doctor' ? 238 : 362) : EDGE[place])
/** Every message has its own lane. Confirmations and questions go below. */
const laneOf = ({ what }: Trip, i: number) => (Number.parseInt(what) ? 92 + Number.parseInt(what) * 32 : 296 + (i % 3) * 17)
const widthOf = (text: string) => Math.min(150, text.length * 6.7 + 18)

export default function Stage({ run, t, settings }: Props) {
  const written = MESSAGES.flatMap(({ text, at }, nth) => (at <= t ? [{ text, nth }] : []))
  const there = readBy(run, t)
  const stored = run.server.filter(({ at }) => at <= t).slice(-6)
  // With numbers, one can see that something is missing.
  const lines = there.flatMap((entry, i) => {
    const before = there[i - 1]?.nth ?? -1
    return settings.numbers && entry.nth > before + 1 ? [{ ...entry, gap: true }, entry] : [entry]
  }).slice(-8)
  const isAway = t >= TUNNEL && t < TUNNEL + settings.tunnel

  function tickOf(nth: number) {
    if (!settings.retry) return '✓ sent'
    if (run.delivered[nth]! <= t) return '✓✓ on the other phone'
    return run.saved[nth]! <= t ? '✓ at the server' : 'waiting …'
  }

  return (
    <>
      <Phone x={12} y={12} w={168} h={338} name="the doctor">
        {written.map(({ text, nth }) => {
          const w = widthOf(text)
          return (
            <g key={nth} transform={`translate(${150 - w} ${8 + nth * 57})`}>
              <rect width={w} height="27" rx="11" className="fill-note" />
              <Words x={w / 2} y={18} by="middle" size={12.5} className="fill-pen">{text}</Words>
              <Words x={w - 2} y={45} by="end" size={16.5} hand className={tickOf(nth).startsWith('w') ? 'fill-muted' : 'fill-accent'}>{tickOf(nth)}</Words>
            </g>
          )
        })}
      </Phone>

      <Road from={[EDGE.doctor + 4, 60]} to={[236, 60]} />
      <Road from={[364, 60]} to={[EDGE.patient - 4, 60]} broken={isAway} />
      <Place x={240} y={34} w={120} h={318} name="Server">
        {stored.map((entry, i) => (
          <g key={i} transform={`translate(15 ${40 + i * 30})`}>
            <rect width="90" height="24" rx="8" className="fill-raised" />
            <Words x={45} y={17} by="middle" size={13}>message {entry.nth + 1}</Words>
          </g>
        ))}
      </Place>

      <Phone x={420} y={12} w={168} h={338} name="the patient">
        {lines.map((entry, i) => {
          const { text } = MESSAGES[entry.nth]!
          const gap = 'gap' in entry
          const again = !gap && lines.slice(0, i).some((line) => line.nth === entry.nth && !('gap' in line))
          const late = !gap && lines.slice(0, i).some((line) => line.nth > entry.nth)
          return (
            <g key={i} transform={`translate(2 ${8 + i * 36})`}>
              <rect width={gap ? 146 : widthOf(text)} height="27" rx="11" className={gap ? 'fill-panel stroke-fail' : again || late ? 'fill-raised stroke-fail' : 'fill-raised'} strokeWidth="1.5" strokeDasharray={gap ? '4 4' : undefined} />
              <Words x={gap ? 73 : widthOf(text) / 2} y={18} by="middle" size={gap ? 16 : 12.5} hand={gap} className={gap ? 'fill-fail' : 'fill-ink'}>{gap ? 'one is missing …' : text}</Words>
            </g>
          )
        })}
      </Phone>

      {run.trips.map((trip, i) => {
        const y = laneOf(trip, i)
        return <Packet key={i} from={[edgeOf(trip.from, trip.to), y]} to={[edgeOf(trip.to, trip.from), y]} way={share(t, trip.at, trip.arrives)} text={trip.what} lost={trip.lost} colour={Number.parseInt(trip.what) ? 'fill-note' : 'fill-panel'} ink={Number.parseInt(trip.what) ? 'fill-pen' : 'fill-ink'} />
      })}

      {isAway && (
        <g>
          <path d="M408 354V136a96 96 0 0 1 192 0v218Z" className="fill-ink" opacity="0.84" />
          <Words x={504} y={200} by="middle" size={30} hand className="fill-canvas">in the tunnel</Words>
          <Words x={504} y={226} by="middle" size={14} className="fill-canvas">{`${(TUNNEL + settings.tunnel - t).toFixed(0)} seconds more`}</Words>
        </g>
      )}
    </>
  )
}
