import { delay } from '@/design/timing'

export default (
  <>
    <g fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M28 34h96a4 4 0 0 1 4 4v10a8 8 0 0 0 0 16v10a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4V64a8 8 0 0 0 0-16V38a4 4 0 0 1 4-4z" />
      <path d="M98 36v40" strokeDasharray="4 5" />
    </g>
    <path d="M40 50h42M40 62h28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path className="blink" d="m152 30 8 9 14-18" style={delay(0)} />
      <path className="blink" d="m184 48 15 15m0-15-15 15" style={delay(1.2)} />
      <path className="blink" d="m152 86 8 9 14-18" style={delay(2.4)} />
    </g>
  </>
)
