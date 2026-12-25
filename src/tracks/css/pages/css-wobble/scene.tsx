import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="72" y="8" width="74" height="104" rx="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="80" y="18" width="58" height="10" rx="4" opacity=".5" />
    <rect x="80" y="34" width="112" height="10" rx="4" className="grow" />
    {range(3).map((i) => <rect key={i} x="80" y={52 + i * 14} width={[50, 58, 40][i]} height="8" rx="4" opacity=".16" />)}
    <rect x="80" y="94" width="86" height="10" rx="4" className="grow" style={delay(0.5)} />
    <path d="M206 56h22m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.5" className="blink" style={delay(0.9)} />
  </>
)
