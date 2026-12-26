import { delay } from '@/design/timing'

const heights = [1, 3, 5, 4, 3, 2, 2, 1, 1, 1]

export default (
  <>
    <path d="M22 98h196" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    {heights.flatMap((height, x) => Array.from({ length: height }, (_, y) => (
      <circle key={`${x}-${y}`} className="blink" cx={36 + x * 19} cy={88 - y * 15} r="5" style={delay((x * 2 + y) * 0.13, { '--t': '3.6s' })} />
    )))}
    {/* The visit that counts. */}
    <path d="M140 102V20" stroke="currentColor" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
    <text x="148" y="32" fontSize="17" fontWeight="800">75</text>
  </>
)
