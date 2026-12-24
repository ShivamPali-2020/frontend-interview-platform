import type Anthropic from '@anthropic-ai/sdk'
import { BetaMessageStream } from '@anthropic-ai/sdk/lib/BetaMessageStream'
import { useEffect, useRef, useState } from 'react'
import { costOf, type Question } from './config'

/** `setup` means that the key is missing or wrong, so asking again does not help. */
export class ClaudeError extends Error {
  constructor(message: string, readonly setup = false) {
    super(message)
  }
}

async function post(path: string, body?: Question, signal?: AbortSignal) {
  const response = await fetch(`/api/claude${path}`, { method: 'POST', body: JSON.stringify(body), signal })
  if (!response.ok) throw new ClaudeError(await response.text(), response.status === 401)
  return response
}

/** Throws if Claude cannot be reached with the current key. */
export const checkClaude = () => post('/status')

/** When another model took over halfway, the thinking of the first one must not be sent back. */
export function replayable(content: Anthropic.Beta.BetaContentBlock[]) {
  const last = content.findLastIndex((block) => block.type === 'fallback')
  return content.filter((block, i) => i >= last || block.type === 'text' || block.type === 'fallback')
}

/** Sends one question. `onText` receives everything written so far. */
export async function ask(question: Question, onText?: (text: string) => void, signal?: AbortSignal) {
  const response = await post('', question, signal)
  const stream = BetaMessageStream.fromReadableStream(response.body!)
  let text = ''
  stream.on('text', (more) => onText?.((text += more)))
  const { content, stop_reason, usage } = await stream.finalMessage().catch(() => {
    throw new ClaudeError('The connection to Claude broke off.')
  })
  if (stop_reason === 'refusal') throw new ClaudeError('Claude declined to answer this.')
  if (stop_reason !== 'end_turn') throw new ClaudeError('The answer was cut off.')
  const texts = content.flatMap((block) => (block.type === 'text' ? block.text : []))
  return { text: question.schema ? (texts.at(-1) ?? '') : texts.join(''), content: replayable(content), cost: costOf(usage) }
}

/** One question at a time, with its state. Leaving the page stops the answer. */
export function useAsk() {
  const [state, setState] = useState<{ text: string; busy: boolean; error?: ClaudeError }>({ text: '', busy: false })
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
      if (!signal.aborted) setState({ text: '', busy: false, error: error as ClaudeError })
    }
  }

  function stop() {
    running.current?.abort()
    setState({ text: '', busy: false })
  }
  return { ...state, run, stop }
}
