import { Phone, Words } from '@/design/stage'
import { CROWD, END, SHIP, valueAt, type Props } from './simulate'

const [LEFT, RIGHT, FLOOR, HIGH] = [14, 586, 372, 78]
const x = (t: number) => LEFT + ((RIGHT - LEFT) * t) / END

export default function Stage({ run: { hurt, tabs, share, noticed, repaired }, t, settings: { keep, back } }: Props) {
  const now = valueAt(share, t)
  const shipped = t >= SHIP
  const most = Math.max(20, hurt.at(-1)!)
  const steps = Array.from({ length: Math.floor(t) + 1 }, (_, i) => i)
  const mood = !shipped ? 'a quiet afternoon' : t >= repaired ? 'it is over' : t >= noticed ? { build: 'we repair it …', old: 'back to the last one …', flag: 'switched off' }[back] : 'nobody knows it yet'
  return (
    <>
      <Words x={14} y={28} size={20} hand className="fill-muted">Everybody who wants to pay</Words>
      {CROWD.map(({ i, turn }) => {
        const fresh = turn < now * 100
        const fails = fresh && turn % 4 === 0
        const [cx, cy] = [22 + (i % 20) * 14.8, 58 + Math.floor(i / 20) * 34]
        return (
          <g key={i} data-note={fresh ? 'green' : undefined}>
            <circle cx={cx} cy={cy} r="6.6" className={`stroke-edge ${fails ? 'fill-fail' : fresh ? 'fill-note' : 'fill-raised'}`} strokeWidth="1.2" />
            {fails && <path d={`M${cx - 2.6} ${cy - 2.6}l5.2 5.2m0-5.2l-5.2 5.2`} className="stroke-panel" strokeWidth="2" strokeLinecap="round" />}
          </g>
        )
      })}
      {[['', 'the last version'], ['green', 'the new one'], ['fail', 'cannot pay']].map(([kind, name], i) => (
        <g key={name} data-note={kind === 'green' ? 'green' : undefined}>
          <circle cx={26 + [0, 128, 230][i]!} cy="236" r="6.5" className={`stroke-edge ${kind === 'fail' ? 'fill-fail' : kind ? 'fill-note' : 'fill-raised'}`} strokeWidth="1.2" />
          <Words x={38 + [0, 128, 230][i]!} y={240} size={13}>{name}</Words>
        </g>
      ))}

      <rect x="322" y="38" width="124" height="112" rx="13" className="fill-panel stroke-edge" strokeWidth="2.5" />
      <Words x={384} y={62} by="middle" size={16}>Your server</Words>
      <g data-note="yellow" opacity={shipped && !keep ? 0.3 : 1}><rect x="336" y="74" width="96" height="26" rx="6" className="fill-note stroke-edge" strokeWidth="1.5" strokeDasharray={shipped && !keep ? '4 4' : undefined} /><Words x={384} y={91} by="middle" size={12.5} className="fill-pen">cart.1a.js</Words></g>
      {shipped && <g data-note="green"><rect x="336" y="108" width="96" height="26" rx="6" className="fill-note stroke-edge" strokeWidth="1.5" /><Words x={384} y={125} by="middle" size={12.5} className="fill-pen">cart.7f.js</Words></g>}
      <path d="M446 96h20" className="stroke-edge" strokeWidth="2" strokeDasharray="3 5" />
      <Phone x={466} y={14} w={120} h={196} name="open since noon">
        <Words x={4} y={22} size={15} className="title fill-ink">The shop</Words>
        <g data-note="yellow"><rect x="0" y="34" width="104" height="52" rx="8" className="fill-note" /></g>
        {shipped && !keep ? (
          <>
            <Words x={4} y={108} size={12.5} className="fill-fail">cart.1a.js</Words>
            <Words x={4} y={126} size={12.5} className="fill-fail">is not there</Words>
            <Words x={4} y={154} size={20} hand className="fill-fail">{Math.round(valueAt(tabs, t))} fell out</Words>
          </>
        ) : <><rect x="0" y="98" width="104" height="26" rx="8" className="fill-raised" /><Words x={52} y={115} by="middle" size={12.5}>To the cart</Words></>}
      </Phone>
      <Words x={322} y={186} size={24} hand className={t >= repaired ? 'fill-pass' : shipped && t < noticed ? 'fill-fail' : 'fill-ink'}>{mood}</Words>

      {steps.map((at) => valueAt(share, at) > 0 && <g key={at} data-note="green"><rect x={x(at)} y={FLOOR - HIGH * valueAt(share, at)} width={(RIGHT - LEFT) / END + 0.4} height={HIGH * valueAt(share, at)} className="fill-note" /></g>)}
      <path d={`M${steps.map((at) => `${x(at).toFixed(1)} ${(FLOOR - (HIGH * valueAt(hurt, at)) / most).toFixed(1)}`).join('L')}`} fill="none" className="stroke-fail" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${LEFT} ${FLOOR}H${RIGHT}`} className="stroke-edge" strokeWidth="2" strokeLinecap="round" />
      <Words x={14} y={284} size={17} hand className="fill-muted">green: who has the new version</Words>
      <Words x={586} y={284} by="end" size={17} hand className="fill-fail">red: {Math.round(valueAt(hurt, t)).toLocaleString('en-US')} could not pay</Words>
      {[{ at: noticed, name: 'noticed' }, { at: repaired, name: 'over' }].map(({ at, name }) => t >= at && at < END && (
        <g key={name}>
          <path d={`M${x(at)} ${FLOOR - HIGH}V${FLOOR}`} className="stroke-accent" strokeWidth="2" strokeDasharray="4 5" />
          <Words x={x(at) + (name === 'over' ? 4 : -4)} y={390} by={name === 'over' ? 'start' : 'end'} size={13} className="fill-accent">{name}</Words>
        </g>
      ))}
    </>
  )
}
