import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="66" y="8" width="108" height="104" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="70" y="12" width="100" height="14" rx="5" opacity=".5" />
    <rect x="76" y="33" width="88" height="12" rx="4" opacity=".16" />
    <rect x="70" y="53" width="100" height="14" rx="5" className="blink" />
    {range(4).map((i) => <circle key={i} cx={96 + i * 16} cy="82" r="2.5" className="fly" style={delay(0.5 + i * 0.12, { '--x': '0px', '--y': '22px' })} />)}
  </>
)
