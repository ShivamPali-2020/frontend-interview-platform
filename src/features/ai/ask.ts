import { useEffect, useRef, useState } from 'react'
import { providers, type Line, type Provider, type Question } from './config'

/** `setup` names the service whose key is missing or wrong. `any` means that you did not choose it, so another one would do. */
export class AiError extends Error {
  constructor(message: string, readonly setup?: Provider, readonly any = false) {
    super(message)
  }
}

/** Sends something to the relay in the dev server, and reads the lines that come back. */
async function post(path: string, body: Partial<Question>, onLine: (line: Line) => void, signal?: AbortSignal) {
  const response = await fetch(`/api/ai${path}`, { method: 'POST', body: JSON.stringify(body), signal })
  if (!response.ok) throw new AiError(await response.text())
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    const lines = (rest + part.value).split('\n')
    rest = lines.pop()!
    for (const line of lines) onLine(JSON.parse(line) as Line)
  }
}

const errorOf = ({ error, setup, provider }: Line, any?: boolean) => new AiError(error!, setup ? provider : undefined, any)

export type Connection = 'ready' | AiError
/** Finds out for every service whether it can be reached with its key. */
export async function check(onResult: (provider: Provider, connection: Connection) => void) {
  try {
    await post('/status', {}, (line) => onResult(line.provider!, line.ready ? 'ready' : errorOf(line)))
  } catch (error) {
    for (const provider of providers) onResult(provider, error as AiError)
  }
}

/** Sends one question. `onText` receives everything written so far. */
export async function ask(question: Question, onText?: (text: string) => void, signal?: AbortSignal) {
  let text = ''
  let last: Line = {}
  await post('', question, (line) => {
    last = line
    if (line.text) onText?.((text += line.text))
  }, signal)
  if (last.error) throw errorOf(last, !question.provider)
  if (!last.answer) throw new AiError('The answer was cut off.')
  return last.answer
}

/** One question at a time, with its state. Leaving the page stops the answer. */
export function useAsk() {
  const [state, setState] = useState<{ text: string; busy: boolean; error?: AiError }>({ text: '', busy: false })
  const running = useRef<AbortController>(undefined)
  useEffect(() => () => running.current?.abort(), [])

  /** Resolves to nothing if the answer failed or was stopped. */
  async function run(question: Question, onText?: (text: string) => void) {
    running.current?.abort()
    const { signal } = (running.current = new AbortController())
    setState({ text: '', busy: true })
    try {
      const answer = await ask(question, (text) => {
        setState({ text, busy: true })
        onText?.(text)
      }, signal)
      setState({ text: answer.text, busy: false })
      return answer
    } catch (error) {
      if (!signal.aborted) setState({ text: '', busy: false, error: error as AiError })
    }
  }

  function stop() {
    running.current?.abort()
    setState({ text: '', busy: false })
  }
  return { ...state, run, stop }
}
