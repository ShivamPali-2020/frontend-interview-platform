import { delay } from '@/design/timing'

export default [150, 96, 176, 124].map((width, i) => (
  <g key={i}>
    <rect x="30" y={18 + i * 24} width="180" height="10" rx="5" opacity=".14" />
    <rect x="30" y={18 + i * 24} width={width} height="10" rx="5" className="grow" style={delay(i * 0.22)} />
  </g>
))
