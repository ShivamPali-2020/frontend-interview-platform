import { delay, range } from '@/design/timing'

export default (
  <>
    <path d="M120 94 C70 62 82 26 104 28 C113 29 118 35 120 41 C122 35 127 29 136 28 C158 26 170 62 120 94 Z" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".45" />
    <path d="M120 94 C70 62 82 26 104 28 C113 29 118 35 120 41 C122 35 127 29 136 28 C158 26 170 62 120 94 Z" className="blink" />
    {range(3).map((i) => <circle key={i} cx={186 + i * 12} cy="60" r="3" className="blink" style={delay(0.3 + i * 0.2)} />)}
  </>
)
