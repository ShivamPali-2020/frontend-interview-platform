import { delay, range } from '@/design/timing'

export default (
  <>
    <circle cx="120" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="5" opacity=".16" />
    <circle cx="120" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="5" pathLength="1" className="expire" transform="rotate(-90 120 60)" />
    <path d="M112 60 a5 5 0 1 1 8 4 v10 h-6 v-10 a5 5 0 0 1 -2 -4" />
    {range(5).map((i) => <circle key={i} cx="52" cy={20 + i * 20} r="4" opacity=".4" />)}
    {range(5).map((i) => <circle key={i} cx="164" cy={20 + i * 20} r="4" className="fly" style={delay(i * 0.05, { '--x': '44px', '--y': '0px' })} />)}
  </>
)
