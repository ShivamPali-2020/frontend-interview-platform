// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/dom'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { format } from '@/lab/frame/harness'
import { compile, show } from '@/lab/frame/sandbox'
import { stopTimers } from '@/lab/frame/stop-timers'
import { parseAnswer } from '@/lib/teaching'
import { loadQuestions, type Asked } from './load'

const questions = await loadQuestions()
const advanced = questions.filter(({ question }) => question.level === 'Advanced')

stopTimers()
/** A fallback stays for 300 ms, and React measures them with the real clock. */
const realTimeout = setTimeout
const fallback = () => new Promise((done) => realTimeout(done, 320))

test('every question is asked once, and belongs to a chapter or a design', () => {
  // Answers are saved by the text of the question.
  const texts = questions.map(({ question }) => question.q)
  expect(texts.filter((q, i) => texts.indexOf(q) !== i)).toEqual([])
  for (const { card, question } of questions) {
    expect(['chapters', 'designs'], question.q).toContain(card?.kind)
    // Questions are asked without the course around them.
    expect(JSON.stringify(question), question.q).not.toContain('[[')
  }
  for (const { question } of advanced) expect(question.a.length, question.q).toBeGreaterThan(200)
})

/** The code of a question, and what its answer says about the console. */
const example = ({ question }: Asked) => parseAnswer(question.more ?? '').find((block) => typeof block === 'object' && 'run' in block)
const printed = ({ question }: Asked) => /^```console\n([^]*?)\n```$/m.exec(question.a)?.[1]!.split('\n')

describe('the code of a question prints what the answer says', () => {
  const logs: string[] = []
  beforeAll(() => {
    // As Chrome prints them.
    process.removeAllListeners('unhandledRejection').on('unhandledRejection', (error) => void logs.push(`Uncaught (in promise) ${error}`))
    window.addEventListener('error', (event) => {
      event.preventDefault()
      logs.push(`Uncaught ${event.error}`)
    })
    console.log = (...values) => void logs.push(values.map((value) => (typeof value === 'string' ? value : format(value))).join(' '))
    console.error = console.warn = () => {}
  })

  /** Lines in brackets are what somebody does: `(click "Add")`, `(type "abc")`, `(1 second later)`. */
  async function act(step: string) {
    const [, verb, value = ''] = /^\((click|type|\d+(?:\.\d+)?)(?: "(.+)"| seconds? later)\)$/.exec(step) ?? []
    if (!verb) throw new Error(`What does ${step} mean?`)
    if (verb === 'click') fireEvent.click(screen.getByText(value))
    else if (verb === 'type') {
      const field = screen.getByRole<HTMLInputElement>('textbox')
      for (const letter of value) {
        fireEvent.change(field, { target: { value: field.value + letter } })
        await settle()
      }
    } else {
      // In small steps, because React works between two timers.
      for (let i = 0; i < Number(verb) * 10; i++) {
        await vi.advanceTimersByTimeAsync(100)
        await settle()
      }
    }
  }
  /** React works in tasks of its own. */
  async function settle() {
    for (let i = 0; i < 20; i++) await new Promise((done) => setImmediate(done))
  }

  test.each(advanced.filter(example).map((asked) => [asked.question.q, asked] as const))('%s', async (_, asked) => {
    const block = example(asked)
    if (typeof block !== 'object' || !('run' in block)) return
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
    show(compile({ 'App.tsx': 'export default () => null' }))
    logs.length = 0
    try {
      show(compile({ [block.file]: block.run }))
    } catch (error) {
      logs.push(`Uncaught ${error}`)
    }
    await settle()
    for (const step of printed(asked)!.filter((line) => line.startsWith('('))) {
      logs.push(step)
      await act(step)
      if (step.endsWith('later)') && block.run.includes('Suspense')) await fallback()
      await settle()
    }
    // The first sentence of an error is enough, and `…` means that it goes on like this.
    const seen = logs.map((line) => (line.startsWith('Uncaught') ? line.split('. ')[0]! : line))
    const said = printed(asked)!
    expect(said.at(-1) === '…' ? [...seen.slice(0, said.length - 1), '…'] : seen).toEqual(said)
    vi.clearAllTimers()
  })
})
