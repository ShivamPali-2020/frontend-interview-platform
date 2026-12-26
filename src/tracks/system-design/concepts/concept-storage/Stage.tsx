import { Gauge, Packet, Phone, Place, share, Words } from '@/design/stage'
import { ROOM, stepAt, used, type Place as Where, type Props, type Thing } from './simulate'

const COLOUR = (thing: Thing) => (thing === 'ticket' ? 'pink' : thing === 'text' ? 'yellow' : 'blue')
const BOXES: { place: Exclude<Where, 'page'>; name: string; y: number; h: number }[] = [
  { place: 'local', name: 'localStorage', y: 14, h: 104 },
  { place: 'idb', name: 'IndexedDB', y: 130, h: 92 },
  { place: 'cookie', name: 'Cookie, HttpOnly', y: 234, h: 76 },
]

const Note = ({ thing, x, y }: { thing: Thing; x: number; y: number }) => (
  <g data-note={COLOUR(thing)}>
    <rect x={x} y={y} width="54" height="24" rx="5" className="fill-note stroke-edge" strokeWidth="1.2" />
    <Words x={x + 27} y={y + 16} by="middle" size={12} className="fill-pen">{thing}</Words>
  </g>
)

export default function Stage({ run, t, settings: { server } }: Props) {
  const step = stepAt(run, t)
  const places = Object.entries(step?.places ?? {}) as [Thing, Where][]
  const inside = (place: Where) => places.filter(([, where]) => where === place).map(([thing]) => thing)
  const here = (thing: Thing) => places.some(([name]) => name === thing)
  const late = t >= 29
  const looks = t >= 24 && t < 28
  const photos = ['photo 1', 'photo 2', 'photo 3'] as const
  const full = run.steps.some(({ at, wrong }) => at <= t && wrong === 'QuotaExceededError')
  return (
    <>
      <Phone x={14} y={14} w={150} h={296} name={late ? 'eight days later' : t >= 15 && t < 20 ? 'opened again' : 'the report'}>
        <Words x={4} y={22} size={18} className="title fill-ink">Lift 3</Words>
        {here('text') ? [0, 1, 2, 3].map((n) => <rect key={n} x="4" y={38 + n * 14} width={[120, 108, 124, 70][n]} height="7" rx="3.5" className="fill-ink" opacity="0.5" />) : <Words x={4} y={56} size={14} className="fill-muted">No text yet</Words>}
        {photos.map((photo, i) => {
          const taken = t >= 7 + i * 2
          return (
            <g key={photo} data-note="blue">
              <rect x={4 + (i % 2) * 64} y={106 + Math.floor(i / 2) * 58} width="58" height="50" rx="7" className={here(photo) ? 'fill-note' : 'fill-raised'} stroke={taken && !here(photo) ? 'currentColor' : 'none'} strokeWidth="2" strokeDasharray="4 5" />
              {here(photo) ? <path d={`M${12 + (i % 2) * 64} ${148 + Math.floor(i / 2) * 58}l14-20 10 12 8-9 12 17z`} className="fill-pen" /> : taken && <Words x={33 + (i % 2) * 64} y={137 + Math.floor(i / 2) * 58} by="middle" size={20} hand className="fill-fail">gone</Words>}
            </g>
          )
        })}
        {here('ticket') ? <Words x={4} y={250} size={13} className="fill-pass">signed in</Words> : <Words x={4} y={250} size={13} className="fill-muted">Please sign in</Words>}
      </Phone>

      {BOXES.map(({ place, name, y, h }) => {
        const things = inside(place)
        return (
          <Place key={place} x={196} y={y} w={204} h={h} name={name}>
            {things.map((thing, i) => <Note key={thing} thing={thing} x={10 + (i % 3) * 62} y={36 + Math.floor(i / 3) * 28} />)}
            {place === 'local' && <Gauge x={10} y={86} w={184} h={9} full={used(step) / ROOM} colour={full ? 'fill-fail' : 'fill-note'} />}
            {late && place !== 'cookie' && <Words x={102} y={h / 2 + 18} by="middle" size={22} hand className="fill-fail">deleted</Words>}
          </Place>
        )
      })}

      <Place x={440} y={14} w={148} h={208} name="Your server">
        {step?.sent.map((thing, i) => <Note key={thing} thing={thing} x={14 + (i % 2) * 64} y={40 + Math.floor(i / 2) * 32} />)}
        {!server && <Words x={74} y={110} by="middle" size={13} className="fill-muted">knows nothing</Words>}
      </Place>
      {server && <Packet from={[400, 176]} to={[440, 110]} way={share(t, 19.2, 20)} text="report" />}

      {looks && (
        <g transform={`translate(${440 + Math.sin(t * 3) * 4} 236)`}>
          <circle cx="34" cy="30" r="22" className="fill-ink" />
          <path d="M19 28h30" className="stroke-panel" strokeWidth="6" strokeLinecap="round" />
          <Words x={66} y={26} size={20} hand>a foreign</Words>
          <Words x={66} y={46} size={20} hand>script</Words>
          {inside('local').includes('ticket') && <Note thing="ticket" x={8} y={52} />}
        </g>
      )}

      {step && <Words x={14} y={376} size={24} hand>{step.name}</Words>}
      {(step?.wrong ?? step?.fine) && t >= step!.at + 0.6 && <Words x={588} y={376} by="end" size={24} hand className={step!.wrong ? 'fill-fail' : 'fill-pass'}>{step!.wrong ?? step!.fine}</Words>}
    </>
  )
}
