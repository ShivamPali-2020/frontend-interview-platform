import { useState, type CSSProperties } from 'react'
import type { useSandbox } from './useSandbox'
import { fit, useRoom } from './window'

const [NARROW, WIDE] = [280, 1000]
/** On a small screen, there is little room for the preview. But no window is as low as that. */
const LOW = 300

type PreviewProps = {
  sandbox: ReturnType<typeof useSandbox>
  busy?: boolean
  /** For exercises about CSS: a slider makes the window narrower or wider. */
  sizes?: boolean
}

/** The running app, and what stopped it. It has its own colours, so it stays light at night. */
export function LivePreview({ sandbox, busy, sizes }: PreviewProps) {
  const [room, ref] = useRoom()
  const [own, setOwn] = useState<number>()
  // While checks run, they decide.
  const width = sandbox.width ?? own
  const now = Math.round(width ?? room?.width ?? WIDE)
  return (
    <>
      <div ref={ref} className={`relative min-h-0 flex-1 overflow-hidden scheme-light ${width ? 'bg-raised' : 'bg-white'}`}>
        <iframe {...sandbox.frame} key={sandbox.frame.key} title="Live preview" className="block size-full bg-white" style={width && room ? fit(room, width, LOW) : undefined} />
        {sandbox.error && !busy && (
          <pre role="alert" className="absolute inset-x-0 bottom-0 max-h-full overflow-auto border-t-[1.5px] border-line bg-panel p-4 font-mono text-xs whitespace-pre-wrap text-fail">{sandbox.error}</pre>
        )}
      </div>
      {sizes && (
        <label className="flex shrink-0 items-center gap-4 border-t-[1.5px] border-line px-4 py-1.5 text-sm">
          <span className="font-semibold">Window</span>
          <input type="range" className="slider min-w-0 flex-1" min={NARROW} max={WIDE} step={10} value={now} onChange={(e) => setOwn(Number(e.target.value))} style={{ '--at': `${((now - NARROW) / (WIDE - NARROW)) * 100}%` } as CSSProperties} />
          <span className="w-16 text-right tabular-nums">{now} px</span>
        </label>
      )}
    </>
  )
}
