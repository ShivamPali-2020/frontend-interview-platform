import { delay, range } from '@/design/timing'

export default (
  <>
    {/* A waterfall: each one waits for the one before it. */}
    <path d="M26 14v92" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    {range(6).map((i) => <path key={i} className="grow" d={`M${36 + i * 30} ${20 + i * 16}h26`} stroke="currentColor" strokeWidth="8" strokeLinecap="round" style={delay(i * 0.35)} />)}
  </>
)
