import { delay } from '@/design/timing'

export default (
  <>
    <rect x="76" y="10" width="88" height="56" rx="8" opacity=".16" />
    <path d="M84 58l20-26 14 16 10-10 26 20z" className="fly" style={delay(0.3, { '--x': '0px', '--y': '-34px' })} />
    <circle cx="146" cy="24" r="6" className="blink" />
    <g className="fly" style={delay(0.6, { '--x': '0px', '--y': '-40px' })}>
      <rect x="76" y="76" width="70" height="8" rx="4" />
      <rect x="76" y="91" width="88" height="7" rx="3.5" opacity=".5" />
      <rect x="76" y="104" width="50" height="7" rx="3.5" opacity=".5" />
    </g>
  </>
)
