import { delay, range } from '@/design/timing'

export default (
  <>
    {/* A small drawer that is full, and a photo that does not fit. */}
    <rect x="26" y="58" width="82" height="44" rx="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M58 80h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    {range(3).map((i) => <path key={i} d={`M${38 + i * 22} 58v-${10 + (i % 2) * 6}h16v${10 + (i % 2) * 6}`} fill="none" stroke="currentColor" strokeWidth="2.5" />)}
    <g className="fly" style={delay(0, { '--x': '-52px', '--y': '14px' })}>
      <rect x="146" y="14" width="56" height="44" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M154 50l13-18 9 11 7-8 11 15z" />
    </g>
    <path d="M150 92h52M150 104h34" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />
  </>
)
