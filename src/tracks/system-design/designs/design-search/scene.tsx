import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="20" y="20" width="96" height="22" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
    <rect x="30" y="28" width="52" height="6" rx="3" className="grow" />
    {range(3).map((i) => <rect key={i} x="20" y={52 + i * 19} width={96 - i * 14} height="12" rx="4" opacity="0.25" />)}
    {range(3).map((i) => <circle key={i} cx="200" cy={32 + i * 28} r="5" className="fly" style={delay([1.1, 0.2, 0.6][i]!, { '--x': '-76px', '--y': '0px' })} />)}
    <rect x="190" y="18" width="34" height="84" rx="8" opacity="0.5" />
  </>
)
