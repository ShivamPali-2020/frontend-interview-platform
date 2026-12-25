import { delay } from '@/design/timing'

export default (
  <>
    <rect x="24" y="44" width="192" height="34" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
    <rect x="36" y="56" width="44" height="10" rx="5" opacity="0.35" />
    <rect x="88" y="56" width="32" height="10" rx="5" className="blink" style={delay(0, { '--t': '2.4s' })} />
    <rect x="128" y="56" width="58" height="10" rx="5" opacity="0.35" />
    {[84, 124, 192].map((x, i) => (
      <g key={x} transform={`translate(${x} ${i % 2 ? 84 : 14})`} className="blink" style={delay(i * 0.5, { '--t': '1.8s' })}>
        <path d={i % 2 ? 'M0 0l5 16 4 -7 8 -2z' : 'M0 24l3 -17 5 6 8 -1z'} />
      </g>
    ))}
  </>
)
