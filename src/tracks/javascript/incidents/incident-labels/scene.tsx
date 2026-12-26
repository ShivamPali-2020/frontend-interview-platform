import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M16 78h208" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".35" />
    <rect x="150" y="34" width="66" height="44" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="162" y="22" width="42" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <circle className="blink" cx="204" cy="46" r="3.5" style={delay(0, { '--t': '1.8s' })} />
    {/* One label is stuck in the printer, and the others wait behind it. */}
    <path d="M168 78v14l7-5 7 5 7-5 7 5V78z" />
    {range(4).map((i) => (
      <g key={i} className="blink" style={delay(i * 0.3)}>
        <rect x={112 - i * 31} y="54" width="24" height="24" rx="4" />
        <path d={`M${117 - i * 31} 63h14M${117 - i * 31} 69h9`} stroke="var(--color-note, #fff)" strokeWidth="2.5" />
      </g>
    ))}
  </>
)
