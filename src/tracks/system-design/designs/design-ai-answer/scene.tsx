import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="28" y="14" width="184" height="92" rx="12" fill="none" stroke="currentColor" strokeWidth="3" />
    <rect x="138" y="24" width="62" height="14" rx="7" opacity="0.35" />
    {range(3).map((i) => <rect key={i} x="42" y={50 + i * 17} width={[140, 118, 74][i]} height="9" rx="4.5" className="grow" style={delay(i * 0.6)} />)}
    <rect x="126" y="80" width="4" height="16" className="blink" style={delay(0, { '--t': '1s' })} />
  </>
)
