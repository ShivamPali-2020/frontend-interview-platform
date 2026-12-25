import { delay, range } from '@/design/timing'

export default (
  <>
    {range(12).map((i) => <rect key={i} x={24 + (i % 3) * 24} y={16 + Math.floor(i / 3) * 24} width="16" height="16" rx="4" className="blink" style={delay(0.9 + (i % 5) * 0.08)} />)}
    <path d="M100 60 H164" stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />
    <circle cx="104" cy="60" r="5" className="fly" style={delay(0, { '--x': '58px', '--y': '0px' })} />
    {range(3).map((i) => <rect key={i} x="172" y={32 + i * 20} width="44" height="15" rx="5" opacity=".6" />)}
  </>
)
