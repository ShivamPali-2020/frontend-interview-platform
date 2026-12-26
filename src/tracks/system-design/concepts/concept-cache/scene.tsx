import { delay, range } from '@/design/timing'

export default (
  <>
    {/* The original is far away. The copies are close, and one of them is old. */}
    <rect x="22" y="40" width="38" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M31 54h20M31 63h20M31 72h12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    {range(3).map((i) => (
      <g key={i}>
        <path d={`M66 ${63}L${118} ${26 + i * 36}`} stroke="currentColor" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
        <rect x="126" y={11 + i * 36} width="26" height="31" rx="4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray={i === 1 ? '4 5' : undefined} />
        {range(2).map((n) => <circle key={n} className="blink" cx={178 + n * 24} cy={26 + i * 36} r="7" style={delay(i * 0.4 + n * 0.25, { '--t': '2.8s' })} />)}
      </g>
    ))}
  </>
)
