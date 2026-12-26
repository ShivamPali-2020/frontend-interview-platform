import { delay } from '@/design/timing'

export default (
  <>
    <rect x="26" y="26" width="188" height="16" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect className="grow" x="31" y="31" width="178" height="6" rx="3" />
    <rect x="70" y="62" width="100" height="34" rx="17" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M94 79h52" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    {/* Somebody presses again and again. */}
    <g className="blink" style={delay(0, { '--t': '0.9s' })}>
      <path d="m152 84 18 8-7.5 3-3 8z" />
      <path d="M150 74l-4-6M158 72l2-7M144 80l-7-2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </>
)
