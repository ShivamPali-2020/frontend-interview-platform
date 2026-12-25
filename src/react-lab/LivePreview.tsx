import type { useSandbox } from './useSandbox'

/** The running app, and what stopped it. */
export const LivePreview = ({ sandbox, busy }: { sandbox: ReturnType<typeof useSandbox>; busy?: boolean }) => (
  <div className="relative min-h-0 flex-1 bg-white">
    <iframe {...sandbox.frame} key={sandbox.frame.key} title="Live preview" className="size-full" />
    {sandbox.error && !busy && (
      <pre role="alert" className="absolute inset-x-0 bottom-0 max-h-full overflow-auto border-t border-line bg-panel p-4 font-mono text-xs whitespace-pre-wrap text-fail">{sandbox.error}</pre>
    )}
  </div>
)
