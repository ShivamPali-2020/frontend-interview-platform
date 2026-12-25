import { delay } from '@/design/timing'

export default (
  <>
    <path d="M58 30 V94 M58 48 H78 M58 94 H78 M94 56 V76 M94 74 H114" fill="none" stroke="currentColor" strokeWidth="2" strokeOpacity=".35" />
    {[[48, 20, 62], [80, 42, 74], [116, 68, 56], [80, 88, 48]].map(([x, y, width], i) => (
      <g key={y}>
        <rect x={x} y={y} width="13" height="12" rx="3" />
        <rect x={x! + 20} y={y! + 3} width={width} height="7" rx="3.5" className="grow" style={delay(i * 0.3)} />
      </g>
    ))}
  </>
)
