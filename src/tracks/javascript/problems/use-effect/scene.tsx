import { delay, range } from '@/design/timing'

export default (
  <>
    <circle cx="120" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth="5" opacity=".16" />
    <circle cx="120" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth="5" pathLength="1" className="expire" transform="rotate(-90 120 60)" />
    {range(3).map((i) => <circle key={i} cx={106 + i * 14} cy="60" r="4" className="blink" style={delay(i * 0.25)} />)}
    <circle cx="52" cy="60" r="8" opacity=".5" />
    <circle cx="188" cy="60" r="8" opacity=".5" />
  </>
)
