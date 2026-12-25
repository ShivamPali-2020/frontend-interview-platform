import { delay } from '@/design/timing'

export default (
  <>
    <path d="M40 34 L104 34 L168 60 M40 86 L104 86 L168 60 M104 34 L168 24 L212 60 L168 60 M104 86 L168 96" fill="none" stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />
    {[[40, 34, 0], [40, 86, 0.1], [104, 34, 0.6], [104, 86, 0.8], [168, 24, 1.2], [168, 60, 1.4], [168, 96, 1.5], [212, 60, 2]].map(([cx, cy, at]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" className="blink" style={delay(at!)} />
    ))}
  </>
)
