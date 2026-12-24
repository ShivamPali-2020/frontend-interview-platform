import { useEffect, useRef, useState } from 'react'
import type { RunResult } from '../runner/run'
import type { Files } from '.'
import type { FromPreview, Options, ToPreview } from './preview'

const originOf = (host: number) => `${location.protocol}//preview${host}.${location.host}`

const HUNG = 'Stopped after 5 seconds without an answer. Look for an infinite loop.'
const NOT_STARTED = 'The preview did not start. It needs Chrome, Edge or Firefox, opened at localhost.'
const RELOADED = 'The page reloaded during the checks. Is a form submitting without preventDefault?'

type Job = { message: ToPreview; started: boolean; result: RunResult; resolve: (result: RunResult) => void }

/** Drives the preview frame: live rendering while you type, and check runs in a fresh page. */
export function useSandbox(options: Options = {}) {
  const iframe = useRef<HTMLIFrameElement>(null)
  // Changing the key replaces the frame, which also ends code that hangs.
  const [frame, setFrame] = useState(0)
  // Chrome puts frames of one address into one process. After a hang, only a new address helps.
  const host = useRef(0)
  const waiting = useRef(false)
  const [error, setError] = useState<string>()
  const [logs, setLogs] = useState<string[]>([])
  const files = useRef<Files>(undefined)
  const job = useRef<Job>(undefined)
  const renderId = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ready = useRef(false)

  function post(message: ToPreview) {
    waiting.current = true
    iframe.current?.contentWindow?.postMessage(message, originOf(host.current))
  }

  function watch(ms: number, problem: string) {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (problem === HUNG) {
        files.current = undefined // do not run the same loop again; the next edit will
        restart()
      }
      if (job.current) finish(problem)
      else setError(problem)
    }, ms)
  }

  function restart() {
    if (waiting.current) host.current++
    waiting.current = false
    ready.current = false
    clearTimeout(timer.current)
    setFrame((n) => n + 1)
  }

  function finish(problem?: string) {
    const { result, resolve } = job.current!
    job.current = undefined
    clearTimeout(timer.current)
    resolve({ ...result, error: problem })
  }

  function renderLatest() {
    if (!files.current) return
    setLogs([])
    post({ type: 'render', id: ++renderId.current, files: files.current, options })
    watch(5000, HUNG)
  }

  useEffect(() => {
    if (!ready.current) watch(15_000, NOT_STARTED)

    function receive({ data, source, origin }: MessageEvent<FromPreview>) {
      if (origin !== originOf(host.current) || source !== iframe.current?.contentWindow) return
      const current = job.current
      switch (data.type) {
        case 'ready':
          clearTimeout(timer.current)
          ready.current = true
          if (current && !current.started) {
            current.started = true
            post(current.message)
            return watch(5500, HUNG)
          }
          if (current) finish(RELOADED)
          return renderLatest()
        case 'rendered':
          if (data.id !== renderId.current) return
          waiting.current = false
          clearTimeout(timer.current)
          return setError(data.error)
        case 'error':
          return current ? void current.result.logs.push(data.error) : setError(data.error)
        case 'log':
          return current ? void current.result.logs.push(data.text) : setLogs((all) => [...all, data.text])
        case 'check':
          current?.result.checks.push(data.check)
          return watch(5500, HUNG)
        case 'done':
          waiting.current = false
          if (current) finish(data.error)
          return renderLatest()
      }
    }
    window.addEventListener('message', receive)
    return () => {
      window.removeEventListener('message', receive)
      clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame])

  return {
    error,
    /** What the live preview printed since the last render. */
    logs,
    frame: { key: frame, ref: iframe, src: `${originOf(host.current)}/preview.html` },
    render(next: Files) {
      files.current = next
      if (ready.current && !job.current) renderLatest()
    },
    check(next: Files, tests: string, stage: 1 | 2) {
      files.current = next
      setError(undefined)
      return new Promise<RunResult>((resolve) => {
        job.current = { message: { type: 'check', files: next, tests, stage, options }, started: false, result: { checks: [], logs: [] }, resolve }
        restart()
      })
    },
  }
}
