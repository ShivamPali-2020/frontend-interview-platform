import { mix, Packet, Phone, Place, Road, share, Words } from '@/design/stage'
import { countOf, isOffline, placeOf, type Change, type Props } from './simulate'

const NAMES = { server: 'on the server', tablet: 'on the tablet', paper: 'on paper', gone: 'gone' }
const COLOURS = { server: 'fill-pass', tablet: 'fill-accent', paper: 'fill-muted', gone: 'fill-fail' }
const [FROM, TO] = [[224, 92], [392, 92]] as const
/** The band of the day. */
const [LEFT, RIGHT, HOURS] = [34, 566, 10.5]
const x = (t: number) => mix(LEFT, RIGHT, Math.min(1, t / HOURS))

export default function Stage({ run, t, settings }: Props) {
  const offline = isOffline(run, t)
  const isOpen = t < 5 || t >= run.opens
  const seen = run.entries.filter((entry) => placeOf(entry, t)).slice(-6)
  const lost = countOf(run, t, 'gone')
  const written = countOf(run, t, 'paper')
  const travelling = run.entries.find(({ arrives }) => t < arrives && t >= arrives - 0.15)
  return (
    <>
      <Phone x={24} y={16} w={196} h={236} dark={!isOpen}>
        {isOpen ? (
          <>
            <Words x={10} y={20} size={14} className="fill-muted">Vaccinated today</Words>
            {seen.map((entry, i) => {
              const place = placeOf(entry, t)!
              return (
                <g key={entry.child} transform={`translate(10 ${46 + i * 29})`}>
                  <circle cx="6" cy="-5" r="5" className={COLOURS[place]} />
                  <Words x={20} y={0} size={14}>Child {entry.child}</Words>
                  <Words x={160} y={0} by="end" size={12.5} className={COLOURS[place]}>{NAMES[place]}</Words>
                </g>
              )
            })}
          </>
        ) : (
          <>
            <Words x={90} y={92} by="middle" size={16} className="fill-muted">No connection</Words>
            <Words x={90} y={128} by="middle" size={21} hand className="fill-fail">The app does not open</Words>
          </>
        )}
      </Phone>
      <Words x={122} y={276} by="middle" size={21} hand>the tablet in the village</Words>

      <Road from={FROM} to={TO} broken={offline} />
      {offline && <Words x={308} y={80} by="middle" size={21} hand className="fill-fail">no network</Words>}
      {travelling && <Packet from={FROM} to={TO} way={share(t, travelling.arrives - 0.15, travelling.arrives)} />}
      {lost > 0 && <Words x={308} y={122} by="middle" size={22} hand className="fill-fail">{lost} are gone</Words>}
      {written > 0 && <Words x={308} y={lost ? 142 : 122} by="middle" size={20} hand className="fill-muted">{written} are on paper</Words>}
      <Place x={398} y={24} w={178} h={104} name="The clinic" colour="fill-note">
        <Words x={89} y={64} by="middle" size={32} className="title fill-pen">{countOf(run, t, 'server')}</Words>
        <Words x={89} y={89} by="middle" size={17} hand className="fill-pen">records have arrived</Words>
      </Place>

      <Child x={244} name="Child 7" changes={run.changes.slice(0, 2)} t={t} />
      <Child x={416} name="Child 9" changes={run.changes.slice(2)} t={t} />
      <Words x={410} y={280} by="middle" size={18} hand className="fill-muted">what the clinic can see of these two</Words>

      <rect x={LEFT} y="322" width={RIGHT - LEFT} height="18" rx="9" className="fill-pass" opacity="0.35" />
      {settings.gap > 0 && <rect x={x(1)} y="322" width={x(run.back) - x(1)} height="18" className="fill-fail" opacity="0.55" />}
      {settings.gap > 1 && <Words x={(x(1) + x(run.back)) / 2} y={312} by="middle" size={13} className="fill-muted">no network</Words>}
      <path d={`M${x(t)} 316V346`} className="stroke-edge" strokeWidth="3" strokeLinecap="round" />
      {[0, 2, 5, 8, 10].map((hour) => <Words key={hour} x={x(hour)} y={364} by="middle" size={13} className="fill-muted">{8 + hour}:00</Words>)}
      <Words x={x(5)} y={385} by="middle" size={18} hand>the battery is empty</Words>
      <circle cx={x(5)} cy="331" r="5" className="fill-ink" />
    </>
  )
}

/** One child as the clinic sees it. Every value comes from somewhere, and some of them do not stay. */
function Child({ x, name, changes, t }: { x: number; name: string; changes: Change[]; t: number }) {
  const asks = changes.some((change) => t >= change.asks)
  // Of two values of the same field, only the newer arrival is there, unless a person has to choose.
  const known = changes.filter(({ seen }) => t >= seen)
  const isSame = changes[0]!.what === changes[1]!.what
  return (
    <g transform={`translate(${x} 154)`}>
      <rect width="162" height="106" rx="12" className="fill-panel stroke-edge" strokeWidth="2" />
      <Words x={12} y={24} size={15}>{name}</Words>
      {asks && <Words x={150} y={24} by="end" size={18} hand className="fill-accent">which one?</Words>}
      {!known.length && <Words x={12} y={56} size={13} className="fill-muted">no news</Words>}
      {known.map((change, i) => {
        const isGone = t >= change.gone
        const isOld = isSame && !asks && !isGone && known.some((other) => other !== change && t < other.gone && other.from === 'clinic')
        const colour = isGone ? 'fill-fail' : isOld ? 'fill-faint' : 'fill-ink'
        return (
          <g key={change.value} transform={`translate(12 ${50 + i * 28})`}>
            <Words x={0} y={0} size={13} className={colour}>{change.what} {change.value}</Words>
            <Words x={138} y={0} by="end" size={12} className={isGone ? 'fill-fail' : 'fill-muted'}>{isGone ? 'gone' : isOld ? 'older' : change.from}</Words>
            {(isGone || isOld) && <path d="M0 -4.5H92" className={isGone ? 'stroke-fail' : 'stroke-faint'} strokeWidth="2" />}
          </g>
        )
      })}
    </g>
  )
}
