import { delay } from '@/design/timing'

const bike = (x: number, y: number) => (
  <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx={x} cy={y} r="9" />
    <circle cx={x + 30} cy={y} r="9" />
    <path d={`M${x} ${y}l8-15h15l7 15M${x + 8} ${y - 15}l7 15 8-15M${x + 23} ${y - 15}v-5h6M${x + 5} ${y - 18}h7`} />
  </g>
)

export default (
  <>
    <path d="M18 60h204" stroke="currentColor" strokeWidth="2" strokeOpacity=".3" strokeDasharray="4 6" />
    {bike(38, 38)}
    {bike(38, 96)}
    {/* The badge "new" is on the wrong one. */}
    <g className="blink" style={delay(0)}><path d="m150 20 5 8 9 2-6 7 1 9-9-4-9 4 1-9-6-7 9-2z" /></g>
    <g className="blink" style={delay(1.8)}><path d="m150 78 5 8 9 2-6 7 1 9-9-4-9 4 1-9-6-7 9-2z" /></g>
    <path d="M196 26v68M186 84l10 12 10-12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>
)
