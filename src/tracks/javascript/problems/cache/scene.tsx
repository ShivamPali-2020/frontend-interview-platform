import { delay, range } from '@/design/timing'

export default (
  <>
    {range(5).map((i) => (
      <circle key={i} cx="34" cy={20 + i * 20} r="4" className="fly" style={delay(i * 0.1, { '--x': '112px', '--y': `${40 - i * 20}px` })} />
    ))}
    <circle cx="168" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="5" strokeOpacity=".16" />
    <circle cx="168" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="5" pathLength="1" className="expire" transform="rotate(-90 168 60)" />
    <circle cx="168" cy="60" r="9" />
  </>
)
