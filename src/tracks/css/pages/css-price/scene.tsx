import { delay } from '@/design/timing'

export default (
  <>
    {[14, 78].map((y) => <rect key={y} x="28" y={y} width="150" height="28" rx="8" opacity=".14" />)}
    <rect x="28" y="46" width="150" height="28" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {[14, 46, 78].map((y) => <rect key={y} x="34" y={y + 6} width={y === 46 ? 8 : 16} height="16" rx="4" opacity=".5" />)}
    {[14, 78].map((y) => <rect key={y} x="146" y={y + 10} width="24" height="8" rx="4" />)}
    <rect x="50" y="56" width="132" height="8" rx="4" className="grow" />
    <rect x="190" y="56" width="28" height="8" rx="4" className="blink" style={delay(0.9)} />
  </>
)
