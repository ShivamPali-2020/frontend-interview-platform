import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="70" y="8" width="100" height="104" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {range(5).map((i) => <rect key={i} x="80" y={40 + i * 13} width={[80, 66, 74, 50, 70][i]} height="6" rx="3" opacity=".16" />)}
    <rect x="70" y="8" width="100" height="18" rx="7" className="fly" style={delay(0.4, { '--x': '0px', '--y': '36px' })} />
    <path d="M190 90V34m-8 8 8-8 8 8" fill="none" stroke="currentColor" strokeWidth="2.5" className="blink" style={delay(0.8)} />
  </>
)
