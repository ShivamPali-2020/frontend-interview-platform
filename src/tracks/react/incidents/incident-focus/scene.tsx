import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="24" y="34" width="192" height="46" rx="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <text x="38" y="67" fontSize="28" fontWeight="800">P</text>
    <path className="blink" d="M61 45v24" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" style={delay(0, { '--t': '1.1s' })} />
    {/* The other letters are still waiting outside. */}
    {range(4).map((i) => (
      <text key={i} className="fly" x={104 + i * 24} y="106" fontSize="20" fontWeight="700" style={delay(i * 0.35, { '--x': `${-12 - i * 8}px`, '--y': '-18px' })}>{'riya'[i]}</text>
    ))}
  </>
)
