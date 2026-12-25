import { delay, range } from '@/design/timing'

export default (
  <>
    {range(3).map((i) => (
      <g key={i}>
        <rect x="30" y={14 + i * 33} width="34" height="26" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d={`M35 ${35 + i * 33} l8 -9 l6 6 l4 -4 l7 7`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="76" y={23 + i * 33} width="130" height="9" rx="4.5" opacity=".16" />
        <rect x="76" y={23 + i * 33} width={[130, 74, 22][i]} height="9" rx="4.5" className={i === 2 ? 'blink' : 'grow'} style={delay(i * 0.5)} />
      </g>
    ))}
  </>
)
