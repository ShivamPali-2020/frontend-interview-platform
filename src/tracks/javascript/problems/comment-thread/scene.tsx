import { delay } from '@/design/timing'

export default [[30, 120], [52, 104], [74, 118], [74, 84], [52, 130], [30, 96]].map(([x, width], i) => (
  <g key={i}>
    <circle cx={x} cy={18 + i * 17} r="4.5" />
    <rect x={x! + 11} y={14 + i * 17} width={width} height="8" rx="4" className="grow" style={delay(i * 0.18)} />
  </g>
))
