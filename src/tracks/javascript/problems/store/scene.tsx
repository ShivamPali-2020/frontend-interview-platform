import { delay, range } from '@/design/timing'

export default (
  <>
    <circle cx="120" cy="60" r="16" />
    {range(12).map((i) => {
      const angle = (i / 12) * Math.PI * 2
      const [cx, cy] = [120 + Math.cos(angle) * 84, 60 + Math.sin(angle) * 44]
      return <circle key={i} cx={cx} cy={cy} r="6" className={i % 4 ? '' : 'blink'} opacity={i % 4 ? 0.18 : 1} style={delay(i * 0.1)} />
    })}
  </>
)
