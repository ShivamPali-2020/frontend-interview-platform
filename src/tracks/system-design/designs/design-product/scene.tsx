import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="24" y="10" width="62" height="100" rx="10" fill="none" stroke="currentColor" strokeWidth="3" />
    <rect x="32" y="20" width="46" height="46" rx="5" className="blink" />
    <rect x="32" y="74" width="34" height="6" rx="3" opacity="0.4" />
    <rect x="32" y="88" width="46" height="13" rx="6.5" opacity="0.4" />
    {range(4).map((i) => <rect key={i} x={112 + i * 14} y={24 + i * 21} width={[40, 62, 34, 52][i]} height="12" rx="4" opacity={i === 1 ? 1 : 0.35} className="grow" style={delay(i * 0.35)} />)}
  </>
)
