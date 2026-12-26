import { delay, range } from '@/design/timing'

export default (
  <>
    {/* The text is there. The screen shows nothing. */}
    <rect x="24" y="16" width="74" height="88" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {range(6).map((i) => <path key={i} className="grow" d={`M36 ${32 + i * 12}h${[50, 38, 50, 44, 50, 26][i]}`} stroke="currentColor" strokeWidth="4" strokeLinecap="round" style={delay(i * 0.12)} />)}
    <path d="M112 60h22M127 52l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="152" y="10" width="58" height="100" rx="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {range(3).map((i) => <circle key={i} className="blink" cx={171 + i * 10} cy="60" r="3.5" style={delay(i * 0.25, { '--t': '1.4s' })} />)}
  </>
)
