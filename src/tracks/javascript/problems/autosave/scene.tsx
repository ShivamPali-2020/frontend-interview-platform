import { delay } from '@/design/timing'

export default (
  <>
    <rect x="66" y="12" width="84" height="96" rx="8" fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" />
    {[60, 52, 60, 34].map((width, i) => <rect key={i} x="78" y={28 + i * 18} width={width} height="7" rx="3.5" className="grow" style={delay(i * 0.35)} />)}
    <circle cx="182" cy="60" r="9" className="blink" style={delay(1.7)} />
  </>
)
