import { useEffect, useRef, useState } from 'react'
import type { Files } from '@/lib/content'
import type { FromFrame, Options, ToFrame } from './frame/frame'
import { HUNG, type RunResult } from './run'

const NOT_STARTED = 'The preview did not start. Reload the page and try again.'
const RELOADED = 'The page reloaded during the checks. Is a form submitting without preventDefault?'
/** Chrome likes to put a new frame into the process of the last one, even if that hangs. Then only the next frame starts. */
const RETRY_MS = 1200
const RETRIES = 8

type Job = { message: ToFrame; started: boolean; result: RunResult; resolve: (result: RunResult) => void }

/** Drives the locked frame: live rendering while you type, and check runs in a fresh page. `page` is for exercises about CSS. */
export function useSandbox({ page = false, ...options }: Options & { page?: boolean } = {}) {
  const iframe = useRef<HTMLIFrameElement>(null)
  // A new key replaces the frame.
  const [frame, setFrame] = useState({ key: 0, checks: false })
  const waiting = useRef(false)
  const retries = useRef(0)
  const [error, setError] = useState<string>()
  const [logs, setLogs] = useState<string[]>([])
  const [width, setWidth] = useState<number>()
  const files = useRef<Files>(undefined)
  const job = useRef<Job>(undefined)
  const renderId = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ready = useRef(false)

  function post(message: ToFrame) {
    waiting.current = true
    iframe.current?.contentWindow?.postMessage(message, '*')
  }

  function watch(ms: number, problem: string) {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (job.current) finish(problem)
      else setError(problem)
      if (problem !== HUNG) return
      files.current = undefined // do not run the same code again; the next edit will
      restart()
    }, ms)
  }

  function restart() {
    retries.current = waiting.current ? RETRIES : 0
    waiting.current = false
    replace()
  }

  function replace() {
    ready.current = false
    clearTimeout(timer.current)
    const checks = !!job.current
    setWidth(undefined)
    setFrame(({ key }) => ({ key: key + 1, checks }))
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
    if (!ready.current) {
      if (retries.current-- > 0) timer.current = setTimeout(replace, RETRY_MS)
      else watch(15_000, NOT_STARTED)
    }

    function receive({ data, source }: MessageEvent<FromFrame>) {
      if (source !== iframe.current?.contentWindow) return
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
        case 'width':
          return setWidth(data.width)
        case 'check':
          current?.result.checks.push(data.check)
          return watch(5500, HUNG)
        case 'done':
          waiting.current = false
          if (current) finish(data.error)
          return restart()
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
    /** What a check wants. */
    width,
    /** Only during checks may the app move the focus by itself. Otherwise it would take it from the editor while you type. */
    frame: { key: frame.key, ref: iframe, src: page ? '/frame#page' : '/frame', sandbox: 'allow-scripts allow-forms allow-modals', allow: frame.checks ? 'focus-without-user-activation *' : undefined },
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
