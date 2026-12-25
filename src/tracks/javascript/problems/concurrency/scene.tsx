import { delay, range } from '@/design/timing'

export default range(48).map((i) => {
  const column = i % 12
  const row = Math.floor(i / 12)
  return (
    <rect key={i} x={26 + column * 16} y={18 + row * 23} width="11" height="15" rx="2.5" className="blink" style={delay(column * 0.3 + ((row * 7) % 4) * 0.12, { '--t': '4.4s' })} />
  )
})
