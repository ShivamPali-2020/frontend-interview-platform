import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="28" y="28" width="66" height="64" rx="10" fill="none" stroke="currentColor" strokeWidth="2.5" className="blink" style={delay(0, { '--t': '1.8s' })} />
    {range(3).map((i) => <rect key={i} x="146" y={24 + i * 26} width="64" height="20" rx="5" opacity=".2" />)}
    {range(3).map((i) => <circle key={i} cx="178" cy={34 + i * 26} r="5" />)}
    {range(3).map((i) => <path key={i} d={`M98 60 L142 ${34 + i * 26}`} stroke="currentColor" strokeWidth="2" className="blink" style={delay(0.3 + i * 0.35)} />)}
  </>
)
