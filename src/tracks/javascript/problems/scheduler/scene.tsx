import { delay, range } from '@/design/timing'

export default (
  <>
    {range(5).map((i) => <rect key={i} x={24 + i * 40} y="34" width="28" height="22" rx="4" className="grow" style={delay(i * 0.4)} />)}
    {range(4).map((i) => <circle key={i} cx={58 + i * 40} cy="84" r="5" className="blink" style={delay(0.35 + i * 0.4)} />)}
    <path d="M24 70 H216" stroke="currentColor" strokeOpacity=".25" />
  </>
)
