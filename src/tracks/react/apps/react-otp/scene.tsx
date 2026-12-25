import { delay, range } from '@/design/timing'

export default (
  <>
    {range(6).map((i) => <rect key={i} x={24 + i * 33} y="38" width="27" height="38" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />)}
    <rect x="32" y="49" width="11" height="16" rx="3" />
    {range(5).map((i) => <rect key={i} x="32" y="49" width="11" height="16" rx="3" className="fly" style={delay(i * 0.12, { '--x': '0px', '--y': '46px' })} />)}
    <rect x="24" y="84" width="27" height="4" rx="2" className="blink" />
  </>
)
