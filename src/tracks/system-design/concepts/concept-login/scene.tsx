import { delay } from '@/design/timing'

const ticket = 'M0 0h66v10a6 6 0 0 0 0 12v10H0V22a6 6 0 0 0 0-12z'

export default (
  <>
    {/* One ticket, and a copy of it that works just as well. */}
    <g transform="translate(26 44)">
      <path d={ticket} fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M12 12h30M12 21h18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </g>
    <g transform="translate(120 76) rotate(-6)">
      <g className="blink" style={delay(0.3, { '--t': '2.6s' })}>
        <path d={ticket} fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 5" />
        <path d="M12 12h30M12 21h18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
    <path d="M168 14h40v46h-40zM200 38h.1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>
)
