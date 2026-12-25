import type { ReactNode } from 'react'
import { Cross, Stamp, Tick } from '@/design/board'
import type { RunResult } from './run'

/** What the checks say. They are ticked off one after the other, by hand. */
export function Results({ result, running, solved, next }: { result?: RunResult & { runId: number }; running: boolean; solved: boolean; /** What comes after solving it. */ next?: ReactNode }) {
  const passed = result?.checks.filter((c) => c.pass).length ?? 0
  const allPassed = !!result && !result.error && passed === result.checks.length
  return (
    <section aria-label="Results" className="relative min-h-44">
      <div className="sheet relative size-full overflow-auto overscroll-contain px-5 py-4 text-sm" aria-live="polite" aria-busy={running}>
        {running && <span className="absolute inset-x-0 top-0 h-1 overflow-hidden"><span className="block h-full animate-[sweep_1s_ease-in-out_infinite] bg-accent" /></span>}
        {!result && <p className="text-muted">Run the checks to see how your code behaves. Your code saves as you type.</p>}
        {!result && solved && next && <div className="mt-4">{next}</div>}
        {result && (
          <>
            {/* The place of the stamp, so that it covers nothing. */}
            {allPassed && <span className="float-right h-14 w-44" />}
            <p className="mb-3 text-base font-bold">
              {result.checks.length ? `${passed} of ${result.checks.length} checks passed. ` : 'The checks could not run.'}
              {allPassed && (solved ? 'The explanation is open.' : 'The twist is waiting next to your code.')}
            </p>
            {allPassed && solved && next && <div className="clear-both mb-5">{next}</div>}
            {result.error && <pre className="mb-3 font-mono whitespace-pre-wrap text-fail">{result.error}</pre>}
            {/* A new run remounts the list, so that the pen moves again. */}
            <ul key={result.runId} className="space-y-1.5">
              {result.checks.map((c, i) => (
                <li key={i} className="grid grid-cols-[1.9rem_1fr] items-start">
                  <span className={c.pass ? 'text-pass' : 'text-fail'}>
                    {c.pass ? <Tick delay={i * 0.09} /> : <Cross delay={i * 0.09} />}
                    <span className="sr-only">{c.pass ? 'Passed:' : 'Failed:'}</span>
                  </span>
                  <span>
                    {c.hidden ? `Hidden check ${c.pass ? 'passed' : 'failed'}` : c.name}
                    {!c.hidden && c.error && <span className="mt-0.5 block font-mono text-xs text-muted">{c.error}</span>}
                  </span>
                </li>
              ))}
            </ul>
            {result.logs.length > 0 && (
              <>
                <h3 className="mt-4 mb-1 font-semibold text-muted">Console</h3>
                <pre className="font-mono text-xs whitespace-pre-wrap">{result.logs.join('\n')}</pre>
              </>
            )}
          </>
        )}
      </div>
      {allPassed && !running && <Stamp key={result.runId} className="absolute top-3 right-6 origin-top-right scale-80 text-pass">{solved ? 'Solved' : 'It works'}</Stamp>}
    </section>
  )
}
