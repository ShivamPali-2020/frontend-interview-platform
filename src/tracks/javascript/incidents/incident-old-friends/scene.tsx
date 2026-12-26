import { delay } from '@/design/timing'

const page = (x: number) => (
  <>
    <rect x={x} y="22" width="84" height="76" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d={`M${x} 38h84`} stroke="currentColor" strokeWidth="2.5" />
    <path d={`M${x + 10} 30h.1M${x + 18} 30h.1M${x + 26} 30h.1`} stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
  </>
)

export default (
  <>
    {page(24)}
    <path d="M36 52h44M36 64h58M36 76h34M36 88h50" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    {/* The other one stays white. */}
    {page(132)}
    <path className="blink" d="M174 58v14M174 82v.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" style={delay(0)} />
  </>
)
