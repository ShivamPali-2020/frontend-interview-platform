import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="70" y="8" width="66" height="104" rx="12" fill="none" stroke="currentColor" strokeWidth="3" />
    <clipPath id="feed-window"><rect x="74" y="12" width="58" height="96" rx="9" /></clipPath>
    <g clipPath="url(#feed-window)">
      {range(4).map((i) => <rect key={i} x="80" y={18 + i * 34} width="46" height="28" rx="5" opacity={0.75 - i * 0.12} className="fly" style={delay(i * 0.12, { '--x': '0px', '--y': '-34px' })} />)}
    </g>
    {range(3).map((i) => <circle key={i} cx={156 + i * 13} cy="96" r="3.5" className="blink" style={delay(i * 0.25, { '--t': '1.6s' })} />)}
  </>
)
