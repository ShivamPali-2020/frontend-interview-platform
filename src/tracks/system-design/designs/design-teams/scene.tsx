import { delay, range } from '@/design/timing'

export default (
  <>
    {/* One falls, and takes all the others with it. */}
    {range(9).map((i) => (
      <rect key={i} x="-5" y="-54" width="10" height="54" rx="3" opacity={i ? 1 - i * 0.07 : 1} fill={i ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="3"
        transform={`translate(${40 + i * 20} 98) rotate(${Math.max(0, 62 - i * 9)})`} className={i ? undefined : 'blink'} style={delay(0, { '--t': '1.6s' })} />
    ))}
    <path d="M20 101H222" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </>
)
