import { delay, range } from '@/design/timing'

export default (
  <>
    {range(3).map((i) => {
      const y = 24 + i * 36
      return (
        <g key={i}>
          <path d={`M40 ${y} L180 60`} stroke="currentColor" strokeOpacity=".22" strokeDasharray={i < 2 ? '3 5' : undefined} />
          <circle cx="40" cy={y} r="7" opacity={i < 2 ? 0.35 : 1} />
          <circle cx="40" cy={y} r="4" className="fly" style={delay([1.1, 0.6, 0.1][i]!, { '--x': '140px', '--y': `${60 - y}px` })} />
        </g>
      )
    })}
    <rect x="180" y="42" width="36" height="36" rx="8" opacity=".3" />
    <rect x="180" y="42" width="36" height="36" rx="8" className="blink" style={delay(1.6, { '--t': '3s' })} />
  </>
)
