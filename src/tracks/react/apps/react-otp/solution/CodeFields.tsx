import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { sendCode, verify } from './api'
import { usePause } from './usePause'

const LENGTH = 6
const EMPTY = Array<string>(LENGTH).fill('')

type Status = 'typing' | 'checking' | 'wrong' | 'right'

export function CodeFields() {
  const [digits, setDigits] = useState(EMPTY)
  const [status, setStatus] = useState<Status>('typing')
  const pause = usePause()
  const fields = useRef<(HTMLInputElement | null)[]>([])
  // Every new SMS begins a new round. Answers from an older one do not count.
  const round = useRef(0)
  const [restarts, setRestarts] = useState(0)
  const checking = status === 'checking'

  const focus = (index: number) => fields.current[Math.min(Math.max(index, 0), LENGTH - 1)]?.focus()

  // Only after drawing are the fields enabled again. Before, the focus would get lost.
  useEffect(() => {
    if (restarts) focus(0)
  }, [restarts])

  function startAgain(next: Status) {
    setDigits(EMPTY)
    setStatus(next)
    setRestarts((count) => count + 1)
  }

  async function check(code: string) {
    const own = round.current
    setStatus('checking')
    const right = await verify(code)
    if (own !== round.current) return
    if (right) setStatus('right')
    else startAgain('wrong')
  }

  /** Typing, pasting and autofill all end here. */
  function put(index: number, text: string) {
    // A whole code belongs to all fields, wherever it was pasted.
    const start = text.length >= LENGTH ? 0 : index
    const next = [...digits]
    for (const [i, digit] of [...text].slice(0, LENGTH - start).entries()) next[start + i] = digit
    setDigits(next)
    setStatus('typing')
    focus(start + text.length)
    if (next.every(Boolean)) void check(next.join(''))
  }

  function change(index: number, value: string) {
    const found = value.replace(/\D/g, '')
    if (!value) return setDigits(digits.with(index, ''))
    // In a full field, the new digit stands before or after the old one.
    const fresh = found.length === 2 ? found.replace(digits[index]!, '') : found
    if (fresh) put(index, fresh)
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'ArrowLeft') focus(index - 1)
    else if (event.key === 'ArrowRight') focus(index + 1)
    else if (event.key === 'Backspace' && !digits[index] && index > 0) {
      setDigits(digits.with(index - 1, ''))
      focus(index - 1)
    } else return
    event.preventDefault()
  }

  async function sendAgain() {
    round.current++
    pause.start()
    startAgain('typing')
    await sendCode()
  }

  return (
    <div>
      <div role="group" aria-label="Code" className="flex gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(field) => void (fields.current[index] = field)}
            aria-label={`Digit ${index + 1}`}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            disabled={checking || status === 'right'}
            className="h-14 w-12 rounded-lg border border-gray-400 text-center text-2xl disabled:opacity-50"
            value={digit}
            onChange={(event) => change(index, event.target.value)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => onKeyDown(event, index)}
            onPaste={(event) => {
              event.preventDefault()
              put(index, event.clipboardData.getData('text').replace(/\D/g, ''))
            }}
          />
        ))}
      </div>
      <p role="status" className="mt-3 text-gray-600">
        {checking && 'Checking…'}
        {status === 'right' && 'Welcome back'}
      </p>
      {status === 'wrong' && <p role="alert" className="text-red-700">This code is not right</p>}
      <button className="mt-4 rounded-lg border border-gray-400 px-3 py-2 disabled:opacity-50" disabled={pause.left > 0} onClick={sendAgain}>
        {pause.left > 0 ? `Send a new code (${pause.left})` : 'Send a new code'}
      </button>
    </div>
  )
}
