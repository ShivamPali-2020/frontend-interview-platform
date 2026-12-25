import { delay } from '@/design/timing'

export default (
  <>
    <rect x="22" y="26" width="92" height="30" rx="13" opacity="0.35" />
    <path d="M88 74l7 7 14-16M100 74l7 7 14-16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="blink" />
    <rect x="150" y="52" width="68" height="30" rx="13" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="5 6" />
    <circle cx="122" cy="41" r="5" className="fly" style={delay(0.4, { '--x': '34px', '--y': '50px' })} />
  </>
)
