import { delay } from '@/design/timing'

const page = (x: number, day: string) => (
  <>
    <rect x={x} y="30" width="58" height="62" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d={`M${x} 48h58`} stroke="currentColor" strokeWidth="2.5" />
    <path d={`M${x + 16} 24v12M${x + 42} 24v12`} stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <text x={x + 29} y="80" textAnchor="middle" fontSize="25" fontWeight="800">{day}</text>
  </>
)

export default (
  <>
    {page(26, '14')}
    {page(156, '15')}
    {/* A cake between two days. */}
    <path d="M102 92V78a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v14zM98 92h44" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M102 82c6 5 6-3 12 0s6 5 12 0 6-3 12 0M120 73V62" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path className="blink" d="M120 47c5 6 4 11 0 12-4-1-5-6 0-12z" style={delay(0, { '--t': '1.6s' })} />
  </>
)
