import { fireEvent, screen } from '@testing-library/dom'
import type { Files } from '@/lib/content'
import { sleep } from './harness'
import { compile, show } from './sandbox'

/** Real time, and a moment for React after each step. The tests have a clock of their own. */
const clock = { wait: (ms: number) => sleep(ms) as Promise<unknown>, settle: () => sleep(60) as Promise<unknown> }

/** Runs the code of a question about React, and does what its steps say: `(click "Add")`, `(type "abc")`, `(1 second later)`. `log` gets each step at its moment. */
export async function play(files: Files, steps: string[], log: (line: string) => void, { wait, settle } = clock) {
  try {
    show(compile(files))
  } catch (error) {
    log(`Uncaught ${error}`)
  }
  await settle()
  for (const step of steps) {
    log(step)
    const [, verb, value = ''] = /^\((click|type|\d+(?:\.\d+)?)(?: "(.+)"| seconds? later)\)$/.exec(step) ?? []
    if (verb === 'click') fireEvent.click(screen.getByText(value))
    else if (verb === 'type') {
      const field = screen.getByRole<HTMLInputElement>('textbox')
      for (const letter of value) {
        fireEvent.change(field, { target: { value: field.value + letter } })
        await settle()
      }
    } else if (verb) await wait(Number(verb) * 1000)
    else throw new Error(`What does ${step} mean?`)
    await settle()
  }
}
