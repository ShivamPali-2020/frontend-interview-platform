import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="40" y="16" width="160" height="88" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".5" />
    <path d="M40 42 H200" stroke="currentColor" strokeWidth="2" opacity=".5" />
    <path d="M62 23 L54 29 L62 35" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="blink" />
    <rect x="76" y="25" width="104" height="8" rx="4" className="grow" />
    {range(3).map((i) => <rect key={i} x={54 + i * 46} y="54" width="38" height="38" rx="6" className="blink" style={delay(0.6 + i * 0.3)} />)}
  </>
)
