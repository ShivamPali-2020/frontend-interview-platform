import { delay, range } from '@/design/timing'

export default (
  <>
    {range(11).map((i) => <rect key={i} x="70" y={6 + i * 10} width="100" height="6" rx="3" className="blink" style={delay(i * 0.24)} />)}
    <rect x="60" y="38" width="120" height="44" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="196" y="46" width="5" height="22" rx="2.5" opacity=".6" />
  </>
)
