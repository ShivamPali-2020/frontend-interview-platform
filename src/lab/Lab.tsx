import { useEffect, useRef, useState } from 'react'
import { Folder } from '@/design/Folder'
import type { Files } from '@/lib/content'
import css from './demo.css?raw'
import { FileEditor } from './FileEditor'
import { LivePreview } from './LivePreview'
import type { RunResult } from './run'
import { useSandbox } from './useSandbox'

type LabProps = { files: Files; compare?: Files; check?: string; version?: 'before' | 'after'; onVersion?: (version: 'before' | 'after') => void }

/** Editable code with a live preview. Change `key` to load other code. Experiments are not saved. */
export function Lab({ files: initial, compare, check: tests, version, onVersion }: LabProps) {
  const page = 'page.html' in initial
  // A script has nothing to show but its console.
  const script = 'script.js' in initial
  const sandbox = useSandbox(page ? { page } : { css, strict: false })
  const files = useRef<Files>(initial)
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [reset, setReset] = useState(0)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult>()

  useEffect(() => {
    files.current = initial
    sandbox.render(initial)
    return () => clearTimeout(typing.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset])

  function change(next: Files) {
    files.current = next
    clearTimeout(typing.current)
    typing.current = setTimeout(() => {
      setResult(undefined)
      sandbox.render(next)
    }, 500)
  }

  async function check() {
    if (running || (!tests && !files.current['tests.js'])) return
    clearTimeout(typing.current)
    setRunning(true)
    // In the testing chapter the tests are part of the code you edit.
    const { 'tests.js': own, ...code } = files.current
    setResult(await sandbox.check(code, own ?? tests!, 2))
    setRunning(false)
  }

  const logs = result?.logs ?? sandbox.logs
  return (
    <section aria-label="Lab" className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_30rem] gap-4 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]">
      <FileEditor key={reset} initial={initial} locked={[]} compare={compare} onChange={change} onRun={check} />
      <Folder
        label="Preview"
        tabs={onVersion ? (['before', 'after'] as const) : (['before'] as const)}
        value={version ?? 'before'}
        onChange={onVersion}
        show={(name) => (onVersion ? (name === 'before' ? 'Before' : 'After') : script ? 'Its console follows your edits' : 'It follows your edits')}
        actions={
          <>
            <button className="btn" onClick={() => { setResult(undefined); setReset(reset + 1) }}>Reset</button>
            {(tests || initial['tests.js']) && <button className="btn-primary" disabled={running} onClick={check}>{running ? 'Checking…' : initial['tests.js'] ? 'Run the tests' : 'Check my fix'}</button>}
          </>
        }
      >
        <div className={script ? 'sr-only' : 'contents'}><LivePreview sandbox={sandbox} busy={running} sizes={page} /></div>
        {!page && <div className={`overflow-auto border-line px-4 py-2.5 text-sm ${script ? 'flex-1' : 'max-h-40 shrink-0 border-t-[1.5px]'}`} aria-live="polite">
          {result && (
            <ul className="mb-2 space-y-1">
              {result.checks.map((c) => (
                <li key={c.name} className="grid grid-cols-[2.5rem_1fr]">
                  <span className={`font-semibold ${c.pass ? 'text-pass' : 'text-fail'}`}>{c.pass ? 'Pass' : 'Fail'}</span>
                  <span>{c.name}{c.error && <span className="block font-mono text-xs text-muted">{c.error}</span>}</span>
                </li>
              ))}
              {result.error && <li className="font-mono text-xs text-fail">{result.error}</li>}
            </ul>
          )}
          <p className="font-mono text-xs text-faint">{logs.length ? 'console' : 'The console is empty.'}</p>
          {logs.slice(-60).map((line, i) => <p key={i} className="font-mono text-xs whitespace-pre-wrap">{line}</p>)}
          {script && sandbox.error && <p role="alert" className="font-mono text-xs whitespace-pre-wrap text-fail">{sandbox.error}</p>}
        </div>}
      </Folder>
    </section>
  )
}
