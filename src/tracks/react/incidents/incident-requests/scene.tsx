import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="18" y="38" width="56" height="44" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M18 50h56" stroke="currentColor" strokeWidth="2.5" />
    {range(3).map((i) => <rect key={i} x="178" y={24 + i * 25} width="44" height="20" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" />)}
    <path d="M187 34h.1M187 59h.1M187 84h.1" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    {/* One question after the other, without a break. */}
    {range(8).map((i) => <circle key={i} className="fly" cx="84" cy={44 + (i % 3) * 16} r="4.5" style={delay(i * 0.19, { '--x': '88px', '--y': '0px', animationDuration: '1.5s' })} />)}
  </>
)
