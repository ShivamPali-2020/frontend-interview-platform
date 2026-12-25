import { delay, range } from '@/design/timing'

export default (
  <>
    {range(3).map((i) => <rect key={i} x={38 + i * 58} y="10" width="48" height="100" rx="8" opacity=".14" />)}
    {range(3).map((i) => <rect key={i} x={45 + i * 58} y="18" width="34" height={[7, 24, 14][i]} rx="3" opacity=".5" />)}
    {range(3).map((i) => <rect key={i} x={45 + i * 58} y="88" width="34" height="13" rx="6" className="fly" style={delay(0.4 + i * 0.12, { '--x': '0px', '--y': `${[-44, -8, -26][i]}px` })} />)}
    <path d="M30 94.5h180" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" className="blink" style={delay(1)} />
  </>
)
