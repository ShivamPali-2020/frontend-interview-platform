import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="30" y="12" width="180" height="96" rx="9" opacity=".12" />
    <rect x="74" y="32" width="92" height="56" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="84" y="43" width="50" height="6" rx="3" opacity=".5" />
    {range(2).map((i) => <rect key={i} x={84 + i * 38} y="66" width="32" height="13" rx="4" className="blink" style={delay(i * 0.9, { '--t': '1.8s' })} />)}
  </>
)
