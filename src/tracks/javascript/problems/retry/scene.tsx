import { delay } from '@/design/timing'

export default (
  <>
    <path d="M22 60 H218" stroke="currentColor" strokeOpacity=".25" />
    {[28, 52, 100, 196].map((x, i) => (
      <circle key={x} cx={x} cy="60" r={i === 3 ? 13 : 7} className="blink" style={delay([0, 0.35, 1.05, 2.45][i]!, { '--t': '4.6s' })} />
    ))}
  </>
)
