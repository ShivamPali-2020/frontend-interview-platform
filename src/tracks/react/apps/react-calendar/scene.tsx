import { delay, range } from '@/design/timing'

const cell = (i: number) => ({ x: 34 + (i % 7) * 25, y: 34 + Math.floor(i / 7) * 21, width: 20, height: 16, rx: 4 })

export default (
  <>
    <rect x="34" y="14" width="66" height="9" rx="4.5" />
    {range(28).map((i) => <rect key={i} {...cell(i)} opacity=".14" />)}
    {range(5).map((i) => <rect key={i} {...cell(8 + i)} className="blink" style={delay(i * 0.14)} />)}
    {range(4).map((i) => <rect key={i} {...cell(12 + i)} fill="none" stroke="currentColor" strokeWidth="2.5" className="blink" style={delay(1.7 + i * 0.14)} />)}
  </>
)
