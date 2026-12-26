import { delay } from '@/design/timing'

export default (
  <>
    <path d="M20 98h200" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".35" />
    <path d="M28 88 62 72 96 56 130 40 164 62 198 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    {[[28, 88], [62, 72], [96, 56], [130, 40], [164, 62], [198, 24]].map(([x, y], i) => <circle key={i} className="blink" cx={x} cy={y} r="7" style={delay(i * 0.45, { '--t': '3.2s' })} />)}
    <path d="M164 74v14M158 82l6 7 6-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>
)
