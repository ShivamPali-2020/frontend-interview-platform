import { delay } from '@/design/timing'

export default (
  <>
    {[0, 116].map((x) => (
      <g key={x} opacity=".35">
        <path d={`M${x + 62} 30 L${x + 36} 62 M${x + 62} 30 L${x + 88} 62 M${x + 88} 62 L${x + 88} 94`} stroke="currentColor" strokeWidth="2" />
        {[[62, 30], [36, 62], [88, 62], [88, 94]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={x + cx!} cy={cy} r="8" />)}
      </g>
    ))}
    <circle cx="88" cy="94" r="8" className="fly" style={delay(0, { '--x': '116px', '--y': '0px' })} />
    <circle cx="204" cy="94" r="13" fill="none" stroke="currentColor" strokeWidth="2.5" className="blink" style={delay(1.5, { '--t': '3s' })} />
  </>
)
