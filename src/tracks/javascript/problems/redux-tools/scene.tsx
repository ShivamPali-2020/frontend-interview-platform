import { delay } from '@/design/timing'

export default (
  <>
    <path d="M120 28 L64 60 M120 28 L176 60 M64 60 L40 94 M64 60 L88 94 M176 60 L152 94 M176 60 L200 94" stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />
    {[[120, 28], [64, 60], [176, 60], [40, 94], [88, 94], [152, 94], [200, 94]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="8" opacity=".3" />)}
    {[[200, 94], [176, 60], [120, 28]].map(([cx, cy], i) => <circle key={cx} cx={cx} cy={cy} r="8" className="blink" style={delay(i * 0.4)} />)}
  </>
)
