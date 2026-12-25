import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="58" y="36" width="124" height="48" rx="10" fill="none" stroke="currentColor" strokeWidth="2" opacity=".5" />
    {range(3).map((i) => <rect key={i} x={68 + i * 36} y="46" width="28" height="28" rx="6" opacity={0.35 + i * 0.25} />)}
    <rect x="14" y="46" width="28" height="28" rx="6" className="fly" style={delay(0, { '--x': '54px', '--y': '0px' })} />
    <rect x="140" y="46" width="28" height="28" rx="6" className="fly" style={delay(0.7, { '--x': '62px', '--y': '40px' })} />
  </>
)
