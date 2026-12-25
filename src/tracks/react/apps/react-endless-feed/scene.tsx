import { delay, range } from '@/design/timing'

export default (
  <>
    {range(7).map((i) => <rect key={i} x="62" y={-4 + i * 19} width="116" height="13" rx="4" opacity={i > 1 && i < 5 ? 1 : 0.13} />)}
    <rect x="50" y="29" width="140" height="62" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
    <path d="M204 26 V94" stroke="currentColor" strokeWidth="3" strokeOpacity=".3" strokeLinecap="round" />
    {range(3).map((i) => <rect key={i} x="201" y={34 + i * 18} width="6" height="14" rx="3" className="blink" style={delay(i * 0.5, { '--t': '1.5s' })} />)}
  </>
)
