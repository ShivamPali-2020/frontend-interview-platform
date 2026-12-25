import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="92" y="18" width="130" height="84" rx="12" fill="none" stroke="currentColor" strokeWidth="3" />
    {/* The ball stands still, and somewhere people are shouting already. */}
    {range(9).map((i) => <rect key={i} x={118 + (i % 3) * 11} y={40 + Math.floor(i / 3) * 11} width="10" height="10" opacity={[0.25, 0.6, 0.25, 0.6, 1, 0.6, 0.25, 0.6, 0.25][i]} />)}
    {range(3).map((i) => <circle key={i} cx={176 + i * 12} cy="60" r="3.5" className="blink" style={delay(i * 0.25, { '--t': '1.2s' })} />)}
    {[[62, 32, 30, 22], [56, 60, 18, 60], [62, 88, 30, 98]].map(([x1, y1, x2, y2], i) => (
      <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="blink" style={delay(i * 0.15, { '--t': '0.9s' })} />
    ))}
  </>
)
