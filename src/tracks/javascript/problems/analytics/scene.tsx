import { delay, range } from '@/design/timing'

export default (
  <>
    {range(12).map((i) => {
      const y = 14 + ((i * 41) % 92)
      return <circle key={i} cx={24 + (i % 3) * 16} cy={y} r="3" className="fly" style={delay(i * 0.09, { '--x': `${96 - (i % 3) * 16}px`, '--y': `${60 - y}px` })} />
    })}
    <rect x="112" y="44" width="32" height="32" rx="7" opacity=".45" />
    <rect x="112" y="44" width="32" height="32" rx="7" className="fly" style={delay(1.5, { '--x': '88px', '--y': '0px' })} />
  </>
)
