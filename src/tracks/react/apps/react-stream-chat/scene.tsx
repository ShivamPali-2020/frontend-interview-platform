import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="126" y="14" width="90" height="24" rx="10" opacity=".18" />
    <path d="M36 48 H176 a10 10 0 0 1 10 10 V92 a10 10 0 0 1 -10 10 H46 a10 10 0 0 1 -10 -10 Z" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {[[48, 34], [86, 22], [112, 46], [48, 18], [70, 50], [124, 14]].map(([x, width], i) => (
      <rect key={i} x={x} y={i < 3 ? 60 : 80} width={width} height="8" rx="4" className="blink" style={delay(i * 0.3, { '--t': '3.6s' })} />
    ))}
    {range(3).map((i) => <circle key={i} cx={200 + i * 9} cy="75" r="2.8" className="blink" style={delay(i * 0.2, { '--t': '1.2s' })} />)}
  </>
)
