import { delay } from '@/design/timing'

export default (
  <>
    <path d="M58 32 H120 V60 H168 M58 88 H120 V60" fill="none" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".35" />
    {[20, 76].map((y, i) => <rect key={y} x="26" y={y} width="42" height="24" rx="6" className="blink" style={delay(i * 0.12)} />)}
    <rect x="164" y="42" width="54" height="36" rx="8" opacity=".25" />
    <rect x="164" y="42" width="54" height="36" rx="8" className="blink" style={delay(0.35)} />
  </>
)
