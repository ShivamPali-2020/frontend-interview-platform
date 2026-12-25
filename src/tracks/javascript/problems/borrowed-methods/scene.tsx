import { delay } from '@/design/timing'

export default (
  <>
    <rect x="28" y="34" width="60" height="52" rx="9" opacity=".25" />
    <rect x="152" y="34" width="60" height="52" rx="9" opacity=".25" />
    <circle cx="58" cy="60" r="9" className="fly" style={delay(0, { '--x': '124px', '--y': '0px' })} />
    <circle cx="182" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="2.5" className="blink" style={delay(1.5, { '--t': '3s' })} />
  </>
)
