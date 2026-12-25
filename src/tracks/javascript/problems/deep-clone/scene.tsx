import { delay } from '@/design/timing'

export default [0, 116].map((x) => (
  <g key={x} opacity={x ? 1 : 0.55}>
    <path d={`M${x + 62} 28 L${x + 36} 62 L${x + 62} 96 L${x + 88} 62 Z`} fill="none" stroke="currentColor" strokeOpacity=".4" />
    {[[62, 28], [36, 62], [88, 62], [62, 96]].map(([cx, cy], i) => (
      <circle key={i} cx={x + cx!} cy={cy} r="9" className={x ? 'blink' : ''} style={delay(i * 0.3)} />
    ))}
  </g>
))
