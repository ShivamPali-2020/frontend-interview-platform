import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M44 50h100v58H44zM36 50l12-26h92l12 26z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
    {range(3).map((i) => <rect key={i} x={54 + i * 29} y="64" width="22" height="30" rx="4" className="blink" style={delay(0.5 + i * 0.15)} />)}
    <g className="fly" style={delay(0.2, { '--x': '26px', '--y': '0px' })}>
      <path d="M170 20h38a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8h-22l-12 11V54h-4a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z" />
    </g>
    <path d="M166 82h-14m5-5-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="2.5" />
  </>
)
