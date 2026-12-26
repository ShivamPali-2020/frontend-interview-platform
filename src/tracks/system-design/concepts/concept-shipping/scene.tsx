import { delay, range } from '@/design/timing'

export default (
  <>
    {/* First one of them, then the next row, then everybody. */}
    {range(24).map((i) => {
      const [column, row] = [i % 8, Math.floor(i / 8)]
      return (
        <g key={i}>
          <circle cx={30 + column * 26} cy={28 + row * 32} r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
          {column < 5 && <circle className="blink" cx={30 + column * 26} cy={28 + row * 32} r="5" style={delay(column * 0.45, { '--t': '3.6s' })} />}
        </g>
      )
    })}
  </>
)
