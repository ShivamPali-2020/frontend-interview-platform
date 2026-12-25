import { delay } from '@/design/timing'

export default (
  <>
    {[24, 60, 96].map((y, i) => (
      <g key={y}>
        <path d={`M30 60 H90 Q110 60 118 ${(60 + y) / 2} T150 ${y} H186`} fill="none" stroke="currentColor" strokeWidth="3" strokeOpacity={i === 0 ? 0.7 : 0.2} />
        <rect x="188" y={y - 9} width="28" height="18" rx="5" opacity={i === 0 ? 1 : 0.2} className={i === 0 ? 'blink' : ''} style={delay(1.2, { '--t': '3s' })} />
      </g>
    ))}
    <circle cx="30" cy="60" r="6" className="fly" style={delay(0, { '--x': '64px', '--y': '0px' })} />
  </>
)
