import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M46 60 H194" stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />
    {range(4).map((i) => <circle key={i} cx={46 + i * 49} cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".4" />)}
    {range(4).map((i) => <circle key={i} cx={46 + i * 49} cy="60" r="8" className="blink" style={delay(i * 0.5)} />)}
  </>
)
