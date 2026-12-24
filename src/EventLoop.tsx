import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useState } from 'react'
import type { Place, Script } from './scripts'

const LANES: { place: Place; title: string; color: string }[] = [
  { place: 'web', title: 'Web APIs', color: '#63b8f5' },
  { place: 'micro', title: 'Microtasks', color: '#ad93ff' },
  { place: 'task', title: 'Tasks', color: '#ff8362' },
]
const STACK = { place: 'stack' as const, title: 'Call stack', color: '#f2a93b' }
const STEP_MS = 2600

/** Change `key` to restart with another script. */
export function EventLoop({ script, loop = false, onEnd }: { script: Script; loop?: boolean; onEnd?: () => void }) {
  const calm = useReducedMotion()
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(!calm)
  const group = useId()
  const last = script.frames.length - 1
  const frame = script.frames[at]!
  const idle = !frame.stack.length

  useEffect(() => {
    if (at === last) onEnd?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at === last])

  useEffect(() => {
    if (!playing) return
    if (at === last && !loop) return setPlaying(false)
    const timer = setTimeout(() => setAt(at === last ? 0 : at + 1), at === last ? STEP_MS * 1.6 : STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, at, last, loop])

  const go = (to: number) => {
    setPlaying(false)
    setAt(Math.max(0, Math.min(last, to)))
  }

  const lane = ({ place, title, color }: { place: Place; title: string; color: string }, className = '') => (
    <div key={place} className={`min-w-0 rounded-xl border border-line bg-canvas/60 p-3 ${className}`}>
      <h3 className="mb-2 flex items-center gap-2 text-xs text-muted">
        <span className="size-1.5 rounded-full" style={{ background: color }} /> {title}
      </h3>
      <ul className={`flex gap-1.5 ${place === 'stack' ? 'flex-col-reverse' : 'flex-col'}`}>
        {frame[place].map((label) => (
          <motion.li
            key={label}
            layoutId={label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1, backgroundColor: color }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="truncate rounded-md px-2.5 py-1 font-mono text-xs font-medium text-canvas"
          >
            {label}
          </motion.li>
        ))}
      </ul>
    </div>
  )

  return (
    <LayoutGroup id={group}>
      <div className="rounded-2xl border border-line bg-panel p-3 sm:p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <pre className="overflow-x-auto rounded-xl border border-line bg-canvas/60 py-3 font-mono text-xs leading-6">
            {script.code.map((text, i) => (
              <div key={i} className="relative px-4">
                {frame.line === i + 1 && (
                  <motion.span layoutId="line" className="absolute inset-0 border-l-2 border-accent bg-accent/15" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />
                )}
                <span className={`relative ${frame.line === i + 1 ? 'text-ink' : 'text-muted'}`}>{text}</span>
              </div>
            ))}
          </pre>
          {lane(STACK, 'min-h-32')}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">{LANES.map((l) => lane(l, 'min-h-24'))}</div>

        <div className="mt-4 flex min-h-12 items-start gap-3 px-1">
          <motion.svg
            viewBox="0 0 24 24"
            className={`mt-0.5 size-6 shrink-0 ${idle ? 'text-accent' : 'text-faint'}`}
            animate={{ rotate: idle && !calm ? 360 : 0 }}
            transition={idle && !calm ? { repeat: Infinity, duration: 1.4, ease: 'linear' } : { duration: 0.3 }}
            aria-hidden
          >
            <path d="M12 3a9 9 0 1 1-8.5 6M3 4v5h5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
          <motion.p key={at} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-sm leading-relaxed">
            {frame.note}
          </motion.p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <p className="mr-auto min-h-5 font-mono text-xs text-muted">
            <span className="text-faint">console</span>{' '}
            {frame.log.map((entry) => (
              <motion.span key={entry} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="ml-2 inline-block text-ink">
                {entry}
              </motion.span>
            ))}
          </p>
          <button className="btn px-2.5 py-1 text-xs" onClick={() => go(at - 1)} disabled={at === 0}>Back</button>
          <button
            className="btn px-2.5 py-1 text-xs"
            onClick={() => {
              if (!playing && at === last) setAt(0)
              setPlaying(!playing)
            }}
          >
            {playing ? 'Pause' : at === last ? 'Replay' : 'Play'}
          </button>
          <button className="btn px-2.5 py-1 text-xs" onClick={() => go(at + 1)} disabled={at === last}>Step</button>
        </div>
      </div>
    </LayoutGroup>
  )
}
