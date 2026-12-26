import { delay } from '@/design/timing'

export default (
  <>
    <rect x="80" y="14" width="80" height="94" rx="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M94 32h30M94 44h52M94 54h40" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeOpacity=".45" />
    <path d="M94 84h12l6-14 8 24 7-16 4 6h14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    {/* One doctor goes, the other comes, and the sheet stays. */}
    <g className="blink" style={delay(0)}><circle cx="38" cy="44" r="12" /><path d="M18 92c0-26 40-26 40 0z" /></g>
    <g className="blink" style={delay(1.8)}><circle cx="202" cy="44" r="12" /><path d="M182 92c0-26 40-26 40 0z" /></g>
  </>
)
