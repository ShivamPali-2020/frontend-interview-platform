import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M96 40 H190 L178 80 H108 L94 24 H78" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="116" cy="96" r="7" />
    <circle cx="170" cy="96" r="7" />
    {range(3).map((i) => <rect key={i} x="30" y={24 + i * 26} width="14" height="14" rx="3" className="fly" style={delay(i * 0.35, { '--x': `${86 + i * 20}px`, '--y': `${30 - i * 26}px` })} />)}
  </>
)
