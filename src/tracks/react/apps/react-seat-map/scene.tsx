import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M44 20 Q120 8 196 20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    {range(24).map((i) => {
      const seat = i % 8
      const inFamily = i >= 9 && i <= 12
      return (
        <rect
          key={i} x={36 + seat * 21.5} y={38 + Math.floor(i / 8) * 24} width="16" height="16" rx="5"
          {...(i === 8 ? { fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, className: 'blink', style: delay(0.9, { '--t': '1.8s' }) } : inFamily ? { className: 'blink', style: delay((i - 9) * 0.12) } : { opacity: 0.18 })}
        />
      )
    })}
  </>
)
