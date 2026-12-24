import type { CSSProperties, ReactNode } from 'react'

type Vars = CSSProperties & Record<`--${string}`, string>

/** Overriding the accent on a wrapper recolours every accent utility inside it. */
export const hue = (slug: string) => ({ '--color-accent': HUES[slug] ?? '#f2a93b' }) as CSSProperties

const HUES: Record<string, string> = {
  pubsub: '#f2a93b',
  'debounce-throttle': '#ff8362',
  'promise-utils': '#ad93ff',
  cache: '#54d6a6',
  concurrency: '#63b8f5',
  retry: '#ff7fab',
}

const delay = (seconds: number, extra: Vars = {}) => ({ animationDelay: `${seconds}s`, ...extra }) as Vars
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** Small looping pictures of each mission's problem. */
const SCENES: Record<string, ReactNode> = {
  pubsub: range(4).map((i) => {
    const y = 18 + i * 28
    return (
      <g key={i}>
        <path d={`M62 60 L186 ${y}`} stroke="currentColor" strokeOpacity=".25" />
        <circle cx="62" cy="60" r="4" className="fly" style={delay(i * 0.12, { '--x': '124px', '--y': `${y - 60}px` })} />
        <circle cx="192" cy={y} r="6" className="blink" style={delay(1.35 + i * 0.12, { '--t': '3s' })} />
        {i === 0 && <circle cx="50" cy="60" r="13" />}
      </g>
    )
  }),
  'debounce-throttle': (
    <>
      {range(11).map((i) => (
        <rect key={i} x={24 + i * 15} y="24" width="8" height="34" rx="2" className="blink" style={delay(i * 0.13)} />
      ))}
      <path d="M24 90 H176" stroke="currentColor" strokeOpacity=".25" strokeDasharray="2 5" />
      <circle cx="194" cy="90" r="10" className="blink" style={delay(2.2)} />
    </>
  ),
  'promise-utils': [150, 96, 176, 124].map((width, i) => (
    <g key={i}>
      <rect x="30" y={18 + i * 24} width="180" height="10" rx="5" opacity=".14" />
      <rect x="30" y={18 + i * 24} width={width} height="10" rx="5" className="grow" style={delay(i * 0.22)} />
    </g>
  )),
  cache: (
    <>
      {range(5).map((i) => (
        <circle key={i} cx="34" cy={20 + i * 20} r="4" className="fly" style={delay(i * 0.1, { '--x': '112px', '--y': `${40 - i * 20}px` })} />
      ))}
      <circle cx="168" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="5" strokeOpacity=".16" />
      <circle cx="168" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="5" pathLength="1" className="expire" transform="rotate(-90 168 60)" />
      <circle cx="168" cy="60" r="9" />
    </>
  ),
  concurrency: range(48).map((i) => {
    const column = i % 12
    const row = Math.floor(i / 12)
    return (
      <rect key={i} x={26 + column * 16} y={18 + row * 23} width="11" height="15" rx="2.5" className="blink" style={delay(column * 0.3 + ((row * 7) % 4) * 0.12, { '--t': '4.4s' })} />
    )
  }),
  retry: (
    <>
      <path d="M22 60 H218" stroke="currentColor" strokeOpacity=".25" />
      {[28, 52, 100, 196].map((x, i) => (
        <circle key={x} cx={x} cy="60" r={i === 3 ? 13 : 7} className="blink" style={delay([0, 0.35, 1.05, 2.45][i]!, { '--t': '4.6s' })} />
      ))}
    </>
  ),
}

export const Scene = ({ slug, className = '' }: { slug: string; className?: string }) => (
  <svg viewBox="0 0 240 120" fill="currentColor" aria-hidden className={`scene text-accent ${className}`}>
    {SCENES[slug]}
  </svg>
)
