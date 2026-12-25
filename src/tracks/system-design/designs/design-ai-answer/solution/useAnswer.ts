import { useEffect, useRef, useState } from 'react'
import { EVERY, read, WAIT } from './api'

type State = 'Writing…' | 'Connecting again…' | 'Finished' | 'Stopped' | 'Broken'
/** `last` is the number of the last piece in `text`. */
type Answer = { question: string; text: string; last: number; state?: State }

const TRIES = 3
const NOTHING: Answer = { question: '', text: '', last: 0 }
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** One answer at a time. The pieces come as they like, and the page gets a new text at most every `EVERY` milliseconds. */
export function useAnswer() {
  const [answer, setAnswer] = useState(NOTHING)
  const running = useRef<AbortController>(undefined)
  useEffect(() => () => running.current?.abort(), [])

  async function write({ question, text, last }: Answer) {
    running.current?.abort()
    const { signal } = (running.current = new AbortController())
    let timer: ReturnType<typeof setTimeout> | undefined
    /** An answer that was stopped has nothing to say any more. */
    function show(state: State) {
      clearTimeout(timer)
      timer = undefined
      if (!signal.aborted) setAnswer({ question, text, last, state })
    }

    show('Writing…')
    let failures = 0
    while (failures < TRIES) {
      try {
        for await (const piece of read(question, { signal, after: last })) {
          failures = 0
          if (piece.n <= last) continue
          last = piece.n
          text += piece.text
          timer ??= setTimeout(show, EVERY, 'Writing…')
        }
        return show('Finished')
      } catch {
        failures++
        show('Connecting again…')
        if (failures < TRIES) await sleep(WAIT)
        if (signal.aborted) return
      }
    }
    show('Broken')
  }

  return {
    ...answer,
    isWriting: answer.state === 'Writing…' || answer.state === 'Connecting again…',
    ask: (question: string) => void write({ ...NOTHING, question }),
    goOn: () => void write(answer),
    stop() {
      running.current?.abort()
      setAnswer((now) => ({ ...now, state: 'Stopped' }))
    },
  }
}
