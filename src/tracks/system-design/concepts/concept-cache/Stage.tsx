import { Packet, Phone, Place, Road, Words } from '@/design/stage'
import { HOUR, RELEASE, type Props, type Version } from './simulate'

/** The first version is yellow, the new one green. */
const COLOUR = { 1: 'yellow', 2: 'green' } as const
const [LEFT, WIDE] = [14, 400]

const Sheet = ({ x, y, name, version }: { x: number; y: number; name: string; version: Version }) => (
  <g data-note={COLOUR[version]}>
    <rect x={x} y={y} width="104" height="27" rx="6" className="fill-note stroke-edge" strokeWidth="1.5" />
    <Words x={x + 52} y={y + 18} by="middle" size={12.5} className="fill-pen">{name}</Words>
  </g>
)
const often = (rate: number) => (rate >= 1 ? `${Math.round(rate)} a second` : rate * 60 >= 1 ? `${Math.round(rate * 60)} a minute` : `${Math.max(1, Math.round(rate * 3600))} an hour`)

export default function Stage({ run: { looks, pageAt, styleOf, now, asked, visits }, t, settings: { files, cdn } }: Props) {
  const css = (version: Version) => (files === 'hash' ? (version === 1 ? 'style.1a.css' : 'style.7f.css') : 'style.css')
  const [version, page] = [now(t), pageAt(t)]
  const look = looks.findLast(({ at }) => at <= t)
  const broken = look && look.page !== look.style
  const beat = (t / 60) % 1
  const mood = (at: number) => (pageAt(at) !== styleOf(pageAt(at), at) ? 'fill-fail' : 'fill-note')
  return (
    <>
      <Place x={14} y={52} w={132} h={122} name="Your server">
        <Sheet x={14} y={40} name="the page" version={version} />
        <Sheet x={14} y={78} name={css(version)} version={version} />
      </Place>
      <Place x={232} y={52} w={132} h={122} name="CDN">
        {cdn ? <Sheet x={14} y={40} name="the page" version={page} /> : <Words x={66} y={59} by="middle" size={13} className="fill-muted">asks for the page</Words>}
        {files === 'ask' ? <Words x={66} y={97} by="middle" size={13} className="fill-muted">asks for the CSS</Words> : <Sheet x={14} y={78} name={css(files === 'hash' ? page : 1)} version={files === 'hash' ? page : 1} />}
      </Place>
      <Road from={[146, 113]} to={[232, 113]} />
      <Road from={[364, 113]} to={[440, 113]} />
      {[0, 1, 2].slice(0, asked(t) > 10 ? 3 : asked(t) >= 1 ? 1 : 0).map((i) => <Packet key={i} from={[232, 113]} to={[146, 113]} way={(beat + i / 3) % 1} />)}
      <Packet from={[440, 113]} to={[364, 113]} way={beat} />
      <Words x={189} y={38} by="middle" size={14} className={asked(t) > 10 ? 'fill-fail' : 'fill-pass'}>{often(asked(t))}</Words>
      <Words x={398} y={38} by="middle" size={13} className="fill-muted">{often(visits)}</Words>

      <Words x={LEFT} y={232} size={20} hand className="fill-muted">Everybody sees</Words>
      {Array.from({ length: Math.ceil(t / 60) }, (_, i) => <g key={i} data-note={COLOUR[pageAt(i * 60)]}><rect x={LEFT + (i * WIDE) / 60} y="244" width={WIDE / 60 + 0.4} height="30" className={mood(i * 60)} /></g>)}
      <rect x={LEFT} y="244" width={WIDE} height="30" rx="4" fill="none" className="stroke-edge" strokeWidth="1.5" />
      <path d={`M${LEFT + (WIDE * RELEASE) / HOUR} 238v44`} className="stroke-accent" strokeWidth="2.5" />
      <Words x={LEFT + (WIDE * RELEASE) / HOUR + 7} y={236} size={18} hand className="fill-accent">the new version</Words>
      <Words x={LEFT} y={318} size={20} hand className="fill-muted">Somebody who comes back every four minutes sees</Words>
      <path d={`M${LEFT} 340h${WIDE}`} className="stroke-edge" strokeWidth="1.5" opacity="0.5" />
      {looks.filter(({ at }) => at <= t).map(({ at, page: seen, style }) => (
        <g key={at} data-note={COLOUR[seen]}><circle cx={LEFT + (WIDE * at) / HOUR} cy="340" r="9" className={`stroke-edge ${seen === style ? 'fill-note' : 'fill-fail'}`} strokeWidth="1.5" /></g>
      ))}
      {[['yellow', 'old'], ['green', 'new'], ['', 'broken']].map(([colour, name], i) => (
        <g key={name} data-note={colour || undefined}>
          <rect x={LEFT + i * 74} y="370" width="16" height="16" rx="4" className={`stroke-edge ${colour ? 'fill-note' : 'fill-fail'}`} strokeWidth="1.5" />
          <Words x={LEFT + 23 + i * 74} y={383} size={14}>{name}</Words>
        </g>
      ))}

      <Phone x={440} y={14} w={148} h={320} name={!look ? 'not here yet' : broken ? 'it falls apart' : look.page < version ? 'the old page' : 'all is well'}>
        {look && (broken ? (
          <>
            {['The shop', '• Shoes', '• Shirts', '• Cart', 'Blue shoes', '2,499', 'Buy'].map((text, i) => <text key={text} x={[2, 14, 14, 14, 30, 2, 74][i]} y={[22, 44, 58, 72, 124, 118, 190][i]} className="fill-ink" fontSize={[20, 13, 13, 13, 26, 13, 13][i]} fontFamily="serif">{text}</text>)}
            <rect x="-24" y="204" width="120" height="66" className="fill-raised stroke-edge" strokeWidth="1.5" />
          </>
        ) : (
          <g data-note={COLOUR[look.page]}>
            <rect x="0" y="6" width="132" height="34" rx="8" className="fill-note" />
            <Words x={10} y={28} size={15} className="fill-pen">The shop</Words>
            <rect x="0" y="50" width="132" height="104" rx="10" className="fill-raised" />
            <path d="M28 124c14-4 22-14 30-30l16 14c10 8 26 8 32 12v8H28z" className="fill-ink" />
            {[0, 1, 2].map((n) => <rect key={n} x="0" y={170 + n * 14} width={[126, 110, 70][n]} height="6" rx="3" className="fill-ink" opacity="0.25" />)}
            <rect x="0" y="222" width="132" height="34" rx={look.page === 1 ? 6 : 17} className="fill-note stroke-edge" strokeWidth="1.5" />
            <Words x={66} y={244} by="middle" size={14} className="fill-pen">Buy</Words>
          </g>
        ))}
        {look && <Words x={66} y={284} by="middle" size={12} className="fill-muted">from the {look.from}</Words>}
      </Phone>
    </>
  )
}
