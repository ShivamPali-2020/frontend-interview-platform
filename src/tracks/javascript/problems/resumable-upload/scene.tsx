import { delay, range } from '@/design/timing'

export default (
  <>
    {range(8).map((i) => <rect key={i} x={28 + i * 23.5} y="66" width="19" height="16" rx="4" opacity=".16" />)}
    {range(8).map((i) => <rect key={i} x={28 + i * 23.5} y="66" width="19" height="16" rx="4" className="blink" style={delay(i * 0.25)} />)}
    <path d="M120 50 V24 M108 35 L120 23 L132 35" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </>
)
