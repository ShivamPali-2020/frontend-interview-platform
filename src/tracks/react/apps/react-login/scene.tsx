import { delay } from '@/design/timing'

export default (
  <>
    {[22, 52].map((y, i) => (
      <g key={y}>
        <rect x="60" y={y} width="120" height="22" rx="6" fill="none" stroke="currentColor" strokeWidth="2" opacity=".4" />
        <rect x="68" y={y + 8} width={i ? 48 : 78} height="6" rx="3" className="grow" style={delay(i * 0.5)} />
      </g>
    ))}
    <rect x="60" y="84" width="120" height="20" rx="6" opacity=".25" />
    <rect x="60" y="84" width="120" height="20" rx="6" className="blink" style={delay(1.4)} />
  </>
)
