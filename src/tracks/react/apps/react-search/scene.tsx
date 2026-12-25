import { delay } from '@/design/timing'

export default (
  <>
    {[70, 40, 92, 56].map((width, i) => <rect key={i} x="30" y={20 + i * 23} width={width} height="11" rx="5.5" className="blink" style={delay(i * 0.3)} />)}
    <circle cx="172" cy="54" r="24" fill="none" stroke="currentColor" strokeWidth="5" />
    <path d="M190 72 L208 90" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
  </>
)
