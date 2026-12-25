import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M30 60 H212" stroke="currentColor" strokeOpacity=".25" />
    {range(7).map((i) => (
      <rect key={i} x={26 + i * 28} y="48" width="20" height="24" rx="5" className="blink" style={delay((6 - i) * 0.28)} />
    ))}
    <path d="M200 34 Q120 2 44 34 M44 34 l4 -12 M44 34 l13 1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".6" />
  </>
)
