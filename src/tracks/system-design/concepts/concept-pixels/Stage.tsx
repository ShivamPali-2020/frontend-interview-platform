import { Gauge, Phone, Words } from '@/design/stage'
import { LINES, type Props } from './simulate'

export default function Stage({ run: { files, read, seen, starts, ran, found }, t, settings: { place, inline } }: Props) {
  const done = read.filter((at) => at <= t).length
  const runs = t >= starts && t < ran
  const script = place === 'end' ? 9 : 1
  const stopped = (place === 'head' || place === 'end') && done === script && t < ran && files.page.from < t
  // The lines as they really stand in the file.
  const lines = place === 'end' ? LINES.toSpliced(1, 1).toSpliced(8, 0, LINES[1]!) : LINES
  const tag = place === 'defer' || place === 'async' ? `<script ${place} src="app.js">` : LINES[1]!
  const at = (i: number) => 58 + i * 33
  const visible = t >= seen ? (runs ? read.filter((when) => when <= starts).length : done) : 0
  const tap = (t % 900) / 900
  return (
    <>
      <rect x="12" y="14" width="220" height="372" rx="12" className="fill-panel stroke-edge" strokeWidth="2.5" />
      <Words x={26} y={36} size={17} hand className="fill-muted">page.html</Words>
      {t >= files.page.from && done < LINES.length && <rect x="18" y={at(done) - 18} width="208" height="27" rx="7" className={stopped ? 'fill-fail' : 'fill-note'} opacity={stopped ? 0.22 : 0.6} />}
      {lines.map((line, i) => (
        <text key={i} x="24" y={at(i)} fontSize="12" className={`font-mono ${line.includes('script') ? 'fill-accent' : 'fill-ink'}`} opacity={i < done ? 1 : 0.35}>
          {line.includes('script') ? tag : inline && !i ? '<style> …' : line}
        </text>
      ))}
      {stopped && <Words x={222} y={at(done) + 22} size={18} by="end" hand className="fill-fail">{runs ? 'the script runs' : 'nobody reads on'}</Words>}

      {Object.entries({ 'page.html': files.page, ...(!inline && { 'style.css': files.css }), 'app.js': files.js }).map(([name, { kB, from, to }], i) => (
        <g key={name} opacity={t >= from - 150 ? 1 : 0.35}>
          <Words x={250} y={64 + i * 88} size={15}>{name}</Words>
          <Words x={396} y={64 + i * 88} size={13} by="end" className="fill-muted">{kB} kB</Words>
          <Gauge x={250} y={74 + i * 88} w={146} h={14} full={(t - from) / (to - from)} colour={name === 'app.js' ? 'fill-accent' : 'fill-note'} />
          {name === 'app.js' && t >= to && (
            <Words x={250} y={112 + i * 88} size={18} hand className={t >= ran && !found ? 'fill-fail' : 'fill-muted'}>{runs ? 'it runs …' : t < starts ? 'it waits' : found ? 'found the button' : 'which button?'}</Words>
          )}
        </g>
      ))}

      <Phone x={424} y={14} w={162} h={330} name={t < seen ? 'white' : t < ran ? 'they can read' : found ? 'ready' : 'a dead menu'}>
        {visible > 2 && <rect x="6" y="12" width="118" height="20" rx="6" className="fill-ink" />}
        {[3, 4, 5, 6, 7].map((line, i) => visible > line && (
          <g key={line} className="fill-ink" opacity="0.28">{[0, 1, 2].map((n) => <rect key={n} x="6" y={46 + i * 42 + n * 11} width={n === 2 ? 84 : 134} height="5" rx="2.5" />)}</g>
        ))}
        {visible > 8 && (
          <>
            <rect x="6" y="260" width="134" height="32" rx="16" className={t >= ran && found ? 'fill-note' : 'fill-raised'} />
            <Words x={73} y={281} by="middle" size={14} className={t >= ran && found ? 'fill-pen' : 'fill-muted'}>{t >= ran && found ? 'Menu ✓' : 'Menu'}</Words>
            {!(t >= ran && found) && <circle cx="112" cy="276" r={5 + tap * 18} fill="none" className="stroke-fail" strokeWidth="2.5" opacity={1 - tap} />}
          </>
        )}
      </Phone>
    </>
  )
}
