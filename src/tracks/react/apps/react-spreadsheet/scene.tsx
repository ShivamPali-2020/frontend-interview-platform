import { delay, range } from '@/design/timing'

export default (
  <>
    {range(4).map((i) => <path key={i} d={`M30 ${16 + i * 29} H210`} stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />)}
    {range(4).map((i) => <path key={i} d={`M${30 + i * 60} 16 V103`} stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />)}
    <rect x="32" y="18" width="56" height="25" className="blink" style={delay(0)} opacity=".3" />
    <rect x="92" y="47" width="56" height="25" className="blink" style={delay(0.6)} />
    <rect x="152" y="76" width="56" height="25" className="blink" style={delay(1.2)} />
    <path d="M88 31 C108 31 118 36 119 46 M148 60 C168 60 178 65 179 75 M150 90 C90 96 58 80 59 45" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 5" />
  </>
)
