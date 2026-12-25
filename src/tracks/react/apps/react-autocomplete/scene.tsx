import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="50" y="14" width="140" height="24" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="60" y="23" width="44" height="6" rx="3" className="grow" />
    {range(3).map((i) => <rect key={i} x="50" y={46 + i * 21} width="140" height="17" rx="5" opacity=".14" />)}
    {range(3).map((i) => <rect key={i} x="50" y={46 + i * 21} width="140" height="17" rx="5" className="blink" style={delay(1 + i * 0.45)} />)}
  </>
)
