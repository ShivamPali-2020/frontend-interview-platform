import { delay, range } from '@/design/timing'

export default (
  <>
    {/* Anything new? Nothing. Anything new? Nothing. */}
    <rect x="20" y="34" width="46" height="54" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M30 48h26M30 60h26M30 72h26" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" />
    <rect x="182" y="22" width="40" height="76" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {range(3).map((i) => <g key={i} className="fly" style={delay(i * 0.75, { '--x': '-96px', '--y': '0px' })}><text x="166" y="54" fontSize="22" fontWeight="800">?</text></g>)}
    {range(3).map((i) => <g key={i} className="fly" style={delay(i * 0.75 + 0.35, { '--x': '92px', '--y': '0px' })}><circle cx="80" cy="76" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" /></g>)}
  </>
)
