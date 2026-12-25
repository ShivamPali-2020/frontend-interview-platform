import { delay, range } from '@/design/timing'

export default (
  <>
    {range(24).map((i) => <circle key={i} cx={28 + (i % 8) * 13} cy={26 + Math.floor(i / 8) * 26 + (i % 2) * 11} r="5" opacity="0.35" className="blink" style={delay((i % 5) * 0.3, { '--t': '2s' })} />)}
    <path d="M144 10V48M144 72V110" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    {range(9).map((i) => <rect key={i} x={164 + (i % 3) * 19} y={34 + Math.floor(i / 3) * 19} width="13" height="13" rx="3" fill={i < 7 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" />)}
  </>
)
