import type { useSandbox } from './useSandbox'

/** The running app, and what stopped it. It has its own colours, so it stays light at night. */
export const LivePreview = ({ sandbox, busy }: { sandbox: ReturnType<typeof useSandbox>; busy?: boolean }) => (
  <div className="relative min-h-0 flex-1 bg-white scheme-light">
    <iframe {...sandbox.frame} key={sandbox.frame.key} title="Live preview" className="size-full" />
    {sandbox.error && !busy && (
      <pre role="alert" className="absolute inset-x-0 bottom-0 max-h-full overflow-auto border-t-[1.5px] border-line bg-panel p-4 font-mono text-xs whitespace-pre-wrap text-fail">{sandbox.error}</pre>
    )}
  </div>
)
