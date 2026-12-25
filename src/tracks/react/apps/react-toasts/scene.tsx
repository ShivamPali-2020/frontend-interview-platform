import { delay, range } from '@/design/timing'

export default (
  <>
    <rect x="22" y="14" width="196" height="92" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".35" />
    {range(3).map((i) => (
      <g key={i} className="blink" style={delay(i * 0.5)}>
        <rect x="122" y={76 - i * 25} width="86" height="19" rx="6" />
        <rect x="130" y={84 - i * 25} width={52 - i * 9} height="3.5" rx="1.7" fill="var(--color-note, #fff)" />
      </g>
    ))}
  </>
)
