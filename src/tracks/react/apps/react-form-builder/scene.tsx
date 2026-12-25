import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="132" y="12" width="78" height="96" rx="8" fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" />
    {range(3).map((i) => <rect key={i} x="30" y={24 + i * 28} width="56" height="16" rx="5" opacity=".25" />)}
    {range(3).map((i) => <rect key={i} x="30" y={24 + i * 28} width="56" height="16" rx="5" className="fly" style={delay(i * 0.4, { '--x': '113px', '--y': '0px' })} />)}
  </>
)
