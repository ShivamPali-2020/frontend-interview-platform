import { Packet, Phone, share, Words } from '@/design/stage'
import { openAt, PARTS, type Part, type Props } from './simulate'

const COLOURS: Record<Part, string> = { react: 'blue', dates: 'orange', start: 'yellow', product: 'green', sales: 'teal', chart: 'violet', chat: 'pink' }
const TITLES: Record<string, string> = { start: 'The shop', product: 'Blue shoes', sales: 'Our sales' }

export default function Stage({ run, t }: Props) {
  const { files, loads, opened } = run
  const { at, ready, page, name, kB } = openAt(run, t)
  const released = t >= opened[3]!.at
  const tall = Math.min(62, 350 / files.length)
  return (
    <>
      <Words x={14} y={28} size={21} hand className="fill-muted">Your files</Words>
      {files.map((file, i) => {
        const y = 44 + i * tall
        const last = loads.findLast((load) => load.file === file && load.from <= t)
        const there = !!last && t >= last.to
        // After the release, a file with a change has another name, so the old copy is worth nothing.
        const old = released && !loads.some((load) => load.file === file && load.from >= opened[3]!.at && load.to <= t) && (file.parts.includes('start') || file.name === 'chat')
        let x = 14
        return (
          <g key={file.name}>
            {file.parts.map((part) => {
              const w = PARTS[part] * 0.52
              const box = <g key={part} data-note={COLOURS[part]}><rect x={x} y={y} width={w} height="24" className="fill-note stroke-edge" strokeWidth="1.5" /></g>
              x += w
              return box
            })}
            <Words x={14} y={y + 39} size={12.5}>{file.name}{file.name === 'chat' ? '' : released && file.parts.includes('start') ? '.b7e2.js' : '.3f9a.js'}</Words>
            <Words x={136} y={y + 39} size={12.5} className="fill-muted">{file.kB} kB</Words>
            {(there || old) && <Words x={x + 9} y={y + 18} size={17} hand className={old ? 'fill-fail' : 'fill-pass'}>{!old ? 'on the phone' : file.name === 'chat' ? 'asks again' : 'new name'}</Words>}
          </g>
        )
      })}
      {loads.map((load, i) => <Packet key={i} from={[250, 60 + files.indexOf(load.file) * tall]} to={[416, 170]} way={share(t, load.from, load.to)} text={`${load.file.kB} kB`} colour={load.quiet ? 'fill-raised' : 'fill-note'} ink={load.quiet ? 'fill-ink' : 'fill-pen'} />)}
      {loads.some((load) => load.quiet && load.from <= t && load.to > t) && <Words x={318} y={262} by="middle" size={18} hand className="fill-muted">while they read</Words>}

      <Phone x={424} y={14} w={162} h={330} name={name}>
        {t < ready && kB > 0 ? (
          <>
            <path d="M58 130a16 16 0 1 1 5 11" fill="none" className="stroke-accent" strokeWidth="4" strokeLinecap="round" transform={`rotate(${t * 400} 73 130)`} />
            <Words x={73} y={186} by="middle" size={24} className={`title ${t - at > 3 ? 'fill-fail' : 'fill-ink'}`}>{(t - at).toFixed(1)} s</Words>
          </>
        ) : (
          <>
            <Words x={8} y={30} size={18} className="title fill-ink">{TITLES[page]}</Words>
            {page === 'start' && [0, 1, 2, 3].map((n) => <g key={n} data-note={['yellow', 'green', 'blue', 'orange'][n]}><rect x={8 + (n % 2) * 68} y={46 + Math.floor(n / 2) * 78} width="60" height="68" rx="9" className="fill-note" /></g>)}
            {page === 'product' && <g data-note="blue"><rect x="8" y="46" width="128" height="110" rx="10" className="fill-note" /><path d="M34 122c14-4 22-14 30-30l16 14c10 8 26 8 32 12v8H34z" className="fill-pen" /></g>}
            {page === 'sales' && [42, 70, 56, 96, 84, 118].map((h, n) => <g key={n} data-note="violet"><rect x={10 + n * 21} y={176 - h} width="15" height={h} rx="4" className="fill-note" /></g>)}
            {[0, 1, 2].map((n) => <rect key={n} x="8" y={(page === 'start' ? 214 : 190) + n * 13} width={[128, 112, 74][n]} height="6" rx="3" className="fill-ink" opacity="0.25" />)}
            {files.some((file) => file.name === 'chat') && page === 'start' && <g data-note="pink"><circle cx="122" cy="270" r="14" className="fill-note" /><path d="M116 270h.1M122 270h.1M128 270h.1" className="stroke-pen" strokeWidth="4" strokeLinecap="round" /></g>}
          </>
        )}
      </Phone>
    </>
  )
}
