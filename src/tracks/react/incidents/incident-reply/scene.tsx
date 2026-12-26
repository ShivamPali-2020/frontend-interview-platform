import { delay } from '@/design/timing'

export default (
  <>
    <g fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="42" cy="60" r="19" />
      <circle cx="196" cy="29" r="17" strokeDasharray="5 5" strokeOpacity=".55" />
      <circle cx="196" cy="91" r="17" />
      <path d="M70 54 168 32" strokeOpacity=".35" strokeDasharray="4 6" />
    </g>
    <path d="M36 62a7 7 0 0 0 12 0" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M191 86v-1M201 86v-1M190 98a8 8 0 0 1 12 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <g className="fly" style={delay(0, { '--x': '98px', '--y': '25px' })}>
      <rect x="66" y="50" width="30" height="20" rx="3" />
      <path d="m68 53 13 9 13-9" fill="none" stroke="var(--color-note, #fff)" strokeWidth="2" />
    </g>
  </>
)
