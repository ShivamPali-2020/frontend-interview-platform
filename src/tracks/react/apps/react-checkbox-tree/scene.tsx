import { delay, range } from '@/design/timing'

const box = { width: 17, height: 17, rx: 4, fill: 'none', stroke: 'currentColor', strokeWidth: 2.5 }

export default (
  <>
    <path d="M40 34 V96 M40 60 H64 M40 96 H64" fill="none" stroke="currentColor" strokeWidth="2" strokeOpacity=".35" />
    <rect x="32" y="16" {...box} />
    <rect x="36" y="23" width="9" height="3.5" rx="1.7" className="blink" />
    <rect x="60" y="14" width="96" height="21" rx="6" opacity=".14" />
    {range(2).map((i) => (
      <g key={i}>
        <rect x="68" y={51 + i * 36} {...box} />
        <rect x="94" y={49 + i * 36} width={104 - i * 26} height="21" rx="6" opacity=".14" />
      </g>
    ))}
    <path d="M72 60 l4 4 l7 -8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M72 96 l4 4 l7 -8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="blink" style={delay(1.6)} />
  </>
)
