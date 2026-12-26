import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="22" y="18" width="104" height="74" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M62 104h24M74 92v12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    {range(4).map((i) => <rect key={i} x={34 + (i % 2) * 43} y={30 + Math.floor(i / 2) * 27} width="36" height="20" rx="4" />)}
    {/* More and more clocks, and each one keeps ticking. */}
    {range(9).map((i) => (
      <g key={i} className="blink" style={delay(i * 0.32, { '--t': '3.4s' })}>
        <circle cx={150 + (i % 3) * 31} cy={28 + Math.floor(i / 3) * 31} r="11" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d={`M${150 + (i % 3) * 31} ${21 + Math.floor(i / 3) * 31}v7l5 3`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ))}
  </>
)
