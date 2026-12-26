import { delay, range } from '@/design/timing'

export default (
  <>
    {/* One kitchen makes the same page for everybody, again and again. */}
    <rect x="22" y="34" width="60" height="52" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M36 52h32M36 62h32M36 72h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    {range(5).map((i) => (
      <g key={i} className="fly" style={delay(i * 0.36, { '--x': '64px', '--y': `${(i - 2) * 13}px` })}>
        <rect x="90" y="48" width="18" height="24" rx="3" />
      </g>
    ))}
    {range(5).map((i) => <circle key={i} cx={196 + (i % 2) * 16} cy={22 + i * 19} r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />)}
  </>
)
