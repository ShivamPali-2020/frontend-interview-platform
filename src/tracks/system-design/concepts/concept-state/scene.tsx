import { delay } from '@/design/timing'

const nodes = [[120, 20], [66, 58], [174, 58], [40, 98], [92, 98], [148, 98], [200, 98]] as const
const wires = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]] as const

export default (
  <>
    {/* One small change at the top, and everybody wakes up. */}
    {wires.map(([a, b]) => <path key={b} d={`M${nodes[a]![0]} ${nodes[a]![1]}L${nodes[b]![0]} ${nodes[b]![1]}`} stroke="currentColor" strokeWidth="2" />)}
    {nodes.map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="11" className="fill-note" stroke="currentColor" strokeWidth="2.5" />
        <circle className="blink" cx={x} cy={y} r="6" style={delay(i === 0 ? 0 : i < 3 ? 0.25 : 0.5, { '--t': '2.4s' })} />
      </g>
    ))}
  </>
)
