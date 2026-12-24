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
  'latest-only': '#f7d154',
  'comment-thread': '#7fd86f',
  'undo-history': '#ff9f7a',
  translator: '#5fd3e0',
  'lru-cache': '#c79bff',
  'deep-clone': '#8fb4ff',
  store: '#ffb35c',
  router: '#4fd6c0',
  analytics: '#ff8a9a',
  autosave: '#a8d95a',
  'token-refresh': '#ffcf5a',
  'virtual-list': '#7cc4ff',
  'task-graph': '#d79bff',
  scheduler: '#ff9566',
  signals: '#5ee0a0',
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
  'latest-only': (
    <>
      {range(3).map((i) => {
        const y = 24 + i * 36
        return (
          <g key={i}>
            <path d={`M40 ${y} L180 60`} stroke="currentColor" strokeOpacity=".22" strokeDasharray={i < 2 ? '3 5' : undefined} />
            <circle cx="40" cy={y} r="7" opacity={i < 2 ? 0.35 : 1} />
            <circle cx="40" cy={y} r="4" className="fly" style={delay([1.1, 0.6, 0.1][i]!, { '--x': '140px', '--y': `${60 - y}px` })} />
          </g>
        )
      })}
      <rect x="180" y="42" width="36" height="36" rx="8" opacity=".3" />
      <rect x="180" y="42" width="36" height="36" rx="8" className="blink" style={delay(1.6, { '--t': '3s' })} />
    </>
  ),
  'comment-thread': [[30, 120], [52, 104], [74, 118], [74, 84], [52, 130], [30, 96]].map(([x, width], i) => (
    <g key={i}>
      <circle cx={x} cy={18 + i * 17} r="4.5" />
      <rect x={x! + 11} y={14 + i * 17} width={width} height="8" rx="4" className="grow" style={delay(i * 0.18)} />
    </g>
  )),
  'undo-history': (
    <>
      <path d="M30 60 H212" stroke="currentColor" strokeOpacity=".25" />
      {range(7).map((i) => (
        <rect key={i} x={26 + i * 28} y="48" width="20" height="24" rx="5" className="blink" style={delay((6 - i) * 0.28)} />
      ))}
      <path d="M200 34 Q120 2 44 34 M44 34 l4 -12 M44 34 l13 1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".6" />
    </>
  ),
  translator: ['Aa', 'Żó', 'अ', 'あ'].map((text, i) => (
    <g key={text} className="blink" style={delay(i * 0.9)}>
      <rect x={22 + i * 50} y={i % 2 ? 52 : 26} width="44" height="36" rx="10" opacity=".35" />
      <text x={44 + i * 50} y={i % 2 ? 76 : 50} textAnchor="middle" fontSize="18" fontWeight="600">{text}</text>
    </g>
  )),
  'lru-cache': (
    <>
      <rect x="58" y="36" width="124" height="48" rx="10" fill="none" stroke="currentColor" strokeWidth="2" opacity=".5" />
      {range(3).map((i) => <rect key={i} x={68 + i * 36} y="46" width="28" height="28" rx="6" opacity={0.35 + i * 0.25} />)}
      <rect x="14" y="46" width="28" height="28" rx="6" className="fly" style={delay(0, { '--x': '54px', '--y': '0px' })} />
      <rect x="140" y="46" width="28" height="28" rx="6" className="fly" style={delay(0.7, { '--x': '62px', '--y': '40px' })} />
    </>
  ),
  'deep-clone': [0, 116].map((x) => (
    <g key={x} opacity={x ? 1 : 0.55}>
      <path d={`M${x + 62} 28 L${x + 36} 62 L${x + 62} 96 L${x + 88} 62 Z`} fill="none" stroke="currentColor" strokeOpacity=".4" />
      {[[62, 28], [36, 62], [88, 62], [62, 96]].map(([cx, cy], i) => (
        <circle key={i} cx={x + cx!} cy={cy} r="9" className={x ? 'blink' : ''} style={delay(i * 0.3)} />
      ))}
    </g>
  )),
  store: (
    <>
      <circle cx="120" cy="60" r="16" />
      {range(12).map((i) => {
        const angle = (i / 12) * Math.PI * 2
        const [cx, cy] = [120 + Math.cos(angle) * 84, 60 + Math.sin(angle) * 44]
        return <circle key={i} cx={cx} cy={cy} r="6" className={i % 4 ? '' : 'blink'} opacity={i % 4 ? 0.18 : 1} style={delay(i * 0.1)} />
      })}
    </>
  ),
  router: (
    <>
      {[24, 60, 96].map((y, i) => (
        <g key={y}>
          <path d={`M30 60 H90 Q110 60 118 ${(60 + y) / 2} T150 ${y} H186`} fill="none" stroke="currentColor" strokeWidth="3" strokeOpacity={i === 0 ? 0.7 : 0.2} />
          <rect x="188" y={y - 9} width="28" height="18" rx="5" opacity={i === 0 ? 1 : 0.2} className={i === 0 ? 'blink' : ''} style={delay(1.2, { '--t': '3s' })} />
        </g>
      ))}
      <circle cx="30" cy="60" r="6" className="fly" style={delay(0, { '--x': '64px', '--y': '0px' })} />
    </>
  ),
  analytics: (
    <>
      {range(12).map((i) => {
        const y = 14 + ((i * 41) % 92)
        return <circle key={i} cx={24 + (i % 3) * 16} cy={y} r="3" className="fly" style={delay(i * 0.09, { '--x': `${96 - (i % 3) * 16}px`, '--y': `${60 - y}px` })} />
      })}
      <rect x="112" y="44" width="32" height="32" rx="7" opacity=".45" />
      <rect x="112" y="44" width="32" height="32" rx="7" className="fly" style={delay(1.5, { '--x': '88px', '--y': '0px' })} />
    </>
  ),
  autosave: (
    <>
      <rect x="66" y="12" width="84" height="96" rx="8" fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" />
      {[60, 52, 60, 34].map((width, i) => <rect key={i} x="78" y={28 + i * 18} width={width} height="7" rx="3.5" className="grow" style={delay(i * 0.35)} />)}
      <circle cx="182" cy="60" r="9" className="blink" style={delay(1.7)} />
    </>
  ),
  'token-refresh': (
    <>
      <circle cx="120" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="5" opacity=".16" />
      <circle cx="120" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="5" pathLength="1" className="expire" transform="rotate(-90 120 60)" />
      <path d="M112 60 a5 5 0 1 1 8 4 v10 h-6 v-10 a5 5 0 0 1 -2 -4" />
      {range(5).map((i) => <circle key={i} cx="52" cy={20 + i * 20} r="4" opacity=".4" />)}
      {range(5).map((i) => <circle key={i} cx="164" cy={20 + i * 20} r="4" className="fly" style={delay(i * 0.05, { '--x': '44px', '--y': '0px' })} />)}
    </>
  ),
  'virtual-list': (
    <>
      {range(11).map((i) => <rect key={i} x="70" y={6 + i * 10} width="100" height="6" rx="3" className="blink" style={delay(i * 0.24)} />)}
      <rect x="60" y="38" width="120" height="44" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="196" y="46" width="5" height="22" rx="2.5" opacity=".6" />
    </>
  ),
  'task-graph': (
    <>
      <path d="M40 34 L104 34 L168 60 M40 86 L104 86 L168 60 M104 34 L168 24 L212 60 L168 60 M104 86 L168 96" fill="none" stroke="currentColor" strokeWidth="2" strokeOpacity=".3" />
      {[[40, 34, 0], [40, 86, 0.1], [104, 34, 0.6], [104, 86, 0.8], [168, 24, 1.2], [168, 60, 1.4], [168, 96, 1.5], [212, 60, 2]].map(([cx, cy, at]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" className="blink" style={delay(at!)} />
      ))}
    </>
  ),
  scheduler: (
    <>
      {range(5).map((i) => <rect key={i} x={24 + i * 40} y="34" width="28" height="22" rx="4" className="grow" style={delay(i * 0.4)} />)}
      {range(4).map((i) => <circle key={i} cx={58 + i * 40} cy="84" r="5" className="blink" style={delay(0.35 + i * 0.4)} />)}
      <path d="M24 70 H216" stroke="currentColor" strokeOpacity=".25" />
    </>
  ),
  signals: (
    <>
      <path d="M58 32 H120 V60 H168 M58 88 H120 V60" fill="none" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".35" />
      {[20, 76].map((y, i) => <rect key={y} x="26" y={y} width="42" height="24" rx="6" className="blink" style={delay(i * 0.12)} />)}
      <rect x="164" y="42" width="54" height="36" rx="8" opacity=".25" />
      <rect x="164" y="42" width="54" height="36" rx="8" className="blink" style={delay(0.35)} />
    </>
  ),
}

export const Scene = ({ slug, className = '' }: { slug: string; className?: string }) => (
  <svg viewBox="0 0 240 120" fill="currentColor" aria-hidden className={`scene text-accent ${className}`}>
    {SCENES[slug]}
  </svg>
)
