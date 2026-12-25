import { delay, range } from '@/design/timing'

export default (
  <>
    {range(11).map((i) => (
      <rect key={i} x={24 + i * 15} y="24" width="8" height="34" rx="2" className="blink" style={delay(i * 0.13)} />
    ))}
    <path d="M24 90 H176" stroke="currentColor" strokeOpacity=".25" strokeDasharray="2 5" />
    <circle cx="194" cy="90" r="10" className="blink" style={delay(2.2)} />
  </>
)
