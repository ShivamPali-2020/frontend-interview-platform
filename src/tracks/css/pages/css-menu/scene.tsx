import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="34" y="10" width="172" height="16" rx="5" />
    <rect x="34" y="32" width="172" height="76" rx="8" opacity=".16" />
    <path d="M106 54v32l28-16z" />
    <rect x="146" y="20" width="52" height="68" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 5" />
    {range(3).map((i) => <rect key={i} x="154" y={40 + i * 15} width={[36, 28, 32][i]} height="6" rx="3" className="blink" style={delay(i * 0.2)} />)}
  </>
)
