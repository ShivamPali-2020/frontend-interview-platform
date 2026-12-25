import { delay } from '@/design/timing'

export default ['Aa', 'Żó', 'अ', 'あ'].map((text, i) => (
  <g key={text} className="blink" style={delay(i * 0.9)}>
    <rect x={22 + i * 50} y={i % 2 ? 52 : 26} width="44" height="36" rx="10" opacity=".35" />
    <text x={44 + i * 50} y={i % 2 ? 76 : 50} textAnchor="middle" fontSize="18" fontWeight="600">{text}</text>
  </g>
))
