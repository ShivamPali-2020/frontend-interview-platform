import { useEffect, useEffectEvent, useRef } from 'react'
import type { Files } from '@/lib/content'
import css from './demo.css?raw'
import type { FromFrame, ToFrame } from './frame/frame'

type PlayProps = { files: Files; /** What somebody does, once the code runs. */ steps: string[]; /** Gets every line of the console, and each step at its moment. */ onLine: (line: string) => void; className?: string }

/** Runs code once in the locked frame. An app can be watched, a script has nothing to show. */
export function Play({ files, steps, onLine, className }: PlayProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const receive = useEffectEvent(({ data, source }: MessageEvent<FromFrame>) => {
    const window = frame.current?.contentWindow
    if (!window || source !== window) return
    if (data.type === 'ready') window.postMessage({ type: 'play', files, steps, css } satisfies ToFrame, '*')
    if (data.type === 'log') onLine(data.text)
  })
  useEffect(() => {
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])
  return <iframe ref={frame} title="The app" src="/frame#js" sandbox="allow-scripts allow-forms allow-modals" hidden={'script.js' in files} className={className} />
}
