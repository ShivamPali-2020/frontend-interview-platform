import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M34 34 H206" stroke="currentColor" strokeWidth="2.5" />
    {range(3).map((c) => <rect key={c} x={36 + c * 62} y="18" width="34" height="7" rx="3.5" />)}
    {range(12).map((i) => (
      <rect key={i} x={36 + (i % 3) * 62} y={44 + Math.floor(i / 3) * 17} width={26 + ((i * 7) % 20)} height="7" rx="3.5" className="blink" style={delay(Math.floor(i / 3) * 0.3)} />
    ))}
  </>
)
