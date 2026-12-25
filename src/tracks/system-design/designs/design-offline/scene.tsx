import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="26" y="14" width="72" height="92" rx="10" fill="none" stroke="currentColor" strokeWidth="3" />
    {range(3).map((i) => <rect key={i} x="38" y={30 + i * 22} width="48" height="11" rx="5.5" className="grow" style={delay(i * 0.8)} />)}
    <path d="M106 60h64" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" opacity="0.6" />
    <path d="M130 50l18 20M148 50l-18 20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="blink" style={delay(0, { '--t': '1.6s' })} />
    <rect x="178" y="32" width="42" height="56" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
    <path d="M187 46h24M187 60h24M187 74h14" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.35" />
  </>
)
