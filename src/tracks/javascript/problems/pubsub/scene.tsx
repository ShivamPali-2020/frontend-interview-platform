import { delay, range } from '@/design/timing'

export default range(4).map((i) => {
  const y = 18 + i * 28
  return (
    <g key={i}>
      <path d={`M62 60 L186 ${y}`} stroke="currentColor" strokeOpacity=".25" />
      <circle cx="62" cy="60" r="4" className="fly" style={delay(i * 0.12, { '--x': '124px', '--y': `${y - 60}px` })} />
      <circle cx="192" cy={y} r="6" className="blink" style={delay(1.35 + i * 0.12, { '--t': '3s' })} />
      {i === 0 && <circle cx="50" cy="60" r="13" />}
    </g>
  )
})
