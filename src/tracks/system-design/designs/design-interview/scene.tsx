import { delay } from '@/design/timing'

export default (
  <>
    <rect x="22" y="18" width="134" height="84" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
    <path d="M52 40l5 17 4.5 -7 8.5 -1.5z" className="blink" style={delay(0, { '--t': '1.8s' })} />
    <circle cx="194" cy="60" r="27" fill="none" stroke="currentColor" strokeWidth="3" />
    <path d="M194 42V60L206 68" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M194 27v5M194 88v5M161 60h5M222 60h5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
  </>
)
