import { delay, range } from '@/design/timing'

const boxes = [[84, 72, 72, 24], [92, 50, 56, 20], [84, 26, 40, 22], [128, 30, 34, 18]] as const

export default (
  <>
    {/* One more box, and one more. */}
    {boxes.map(([x, y, w, h], i) => <rect key={i} className="blink" x={x} y={y} width={w} height={h} rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" style={delay(i * 0.5, { '--t': '3.4s' })} />)}
    <path d="M62 100h116" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <path d="M78 100v10M162 100v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    {range(3).map((i) => <path key={i} className="grow" d={`M${198} ${44 + i * 18}h${[22, 14, 18][i]}`} stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" style={delay(i * 0.3)} />)}
    {range(3).map((i) => <path key={i} className="grow" d={`M${20} ${44 + i * 18}h${[18, 22, 14][i]}`} stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" style={delay(i * 0.3 + 0.2)} />)}
  </>
)
