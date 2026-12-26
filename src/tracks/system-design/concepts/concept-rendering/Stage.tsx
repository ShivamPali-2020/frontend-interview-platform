import { Gauge, Packet, Place, Road, Words } from '@/design/stage'
import { lasts, madeAt, oldBy, PAGES, RUSH, type Props } from './simulate'

const [SHELF, WINDOW] = [236, 404]

export default function Stage({ run: { loadAt, queue, rate, waitAt, ways, pages }, t }: Props) {
  const load = loadAt(t)
  const wait = queue[Math.floor(t)]!
  const beat = (t / 24) % 1
  return (
    <>
      <Place x={14} y={118} w={150} h={96} name="Server">
        <Gauge x={16} y={42} w={118} h={14} full={load} colour={load > 1 ? 'fill-fail' : 'fill-note'} />
        <Words x={75} y={80} by="middle" size={14} className={load > 1 ? 'fill-fail' : 'fill-muted'}>{Math.round(load * 100)} % busy</Words>
      </Place>
      {/* Everybody who waits stands in the same queue. */}
      {Array.from({ length: Math.min(36, Math.ceil(wait * 1.5)) }, (_, i) => <circle key={i} cx={24 + (i % 9) * 16} cy={236 + Math.floor(i / 9) * 16} r="5.5" className="fill-accent stroke-edge" strokeWidth="1.2" />)}
      {wait >= 1 && <Words x={16} y={320} size={21} hand className="fill-fail">they wait for {Math.round(wait)} s</Words>}
      <Words x={14} y={62} size={24} className="title fill-ink">{Math.round(rate(t))}</Words>
      <Words x={14} y={84} size={14} className="fill-muted">visits a second</Words>
      {t >= RUSH[0] && t < RUSH[1] && <Words x={80} y={60} size={24} hand className="fill-fail">the rush!</Words>}

      {pages.map((page, i) => {
        const way = ways[page]
        const y = 12 + i * 130
        const middle = y + 56
        // Each road leaves the server at another height, so that none of them crosses a copy.
        const door = [164, 128 + i * 38] as const
        const [old, first] = [oldBy(page, way, t), waitAt(page, t)]
        const copied = way === 'copy' || way === 'build'
        const strange = copied && page === 'mine' && t > 10
        const made = t - madeAt(t)
        const problem = first > 4 ? `white for ${Math.round(first)} s` : strange ? 'whose letters are these?' : old > 0 ? `old for ${lasts(old)}` : ''
        return (
          <g key={page}>
            <Road from={door} to={[copied ? SHELF : WINDOW, middle]} />
            {copied ? (
              <>
                <Road from={[SHELF + 74, middle]} to={[WINDOW, middle]} />
                <rect x={SHELF + 5} y={middle - 27} width="66" height="50" rx="6" className="fill-raised stroke-edge" strokeWidth="1.5" />
                <rect x={SHELF} y={middle - 22} width="66" height="50" rx="6" className="fill-note stroke-edge" strokeWidth="2" />
                <Words x={SHELF + 33} y={middle - 1} by="middle" size={13} className="fill-pen">{way === 'copy' ? 'copy' : 'build'}</Words>
                <Words x={SHELF + 33} y={middle + 17} by="middle" size={12} className="fill-pen">{lasts(way === 'copy' ? made : t)}</Words>
                {way === 'copy' && <Packet from={door} to={[SHELF, middle]} way={t < 45 ? 0 : made / 8} />}
                <Packet from={[SHELF + 74, middle]} to={[WINDOW, middle]} way={(beat + i * 0.3) % 1} />
              </>
            ) : <Packet from={door} to={[WINDOW, middle]} way={(beat + i * 0.3) % 1} text={way === 'browser' ? 'data' : 'page'} />}
            <rect x={WINDOW} y={y} width="184" height="114" rx="12" className="fill-panel stroke-edge" strokeWidth="2.5" />
            <path d={`M${WINDOW} ${y + 26}h184`} className="stroke-edge" strokeWidth="1.5" opacity="0.5" />
            <Words x={WINDOW + 12} y={y + 18} size={13}>{PAGES[page]}</Words>
            <Words x={WINDOW + 174} y={y + 18} size={13} by="end" className={first > 4 ? 'fill-fail' : 'fill-muted'}>{first > 60 ? '60+' : first.toFixed(1)} s</Words>
            {first <= 4 && [0, 1, 2].map((line) => <rect key={line} x={WINDOW + 12} y={y + 40 + line * 14} width={[150, 132, 96][line]} height="6" rx="3" className="fill-ink" opacity="0.25" />)}
            {problem && <Words x={WINDOW + 92} y={y + 102} by="middle" size={19} hand className={first <= 4 && !strange && old <= 60 ? 'fill-muted' : 'fill-fail'}>{problem}</Words>}
          </g>
        )
      })}
    </>
  )
}
