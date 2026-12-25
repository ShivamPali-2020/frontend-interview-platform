import { useState, type SubmitEvent } from 'react'
import { read } from './api'
import { format } from './format'

type State = 'Writing…' | 'Finished' | 'Stopped'

export function Assistant() {
  const [question, setQuestion] = useState('When do I get my deposit back?')
  const [text, setText] = useState('')
  const [state, setState] = useState<State>()

  async function ask(event: SubmitEvent) {
    event.preventDefault()
    setText('')
    setState('Writing…')
    // TODO: nothing can stop it, and the page reads the whole text again for every piece.
    for await (const piece of read(question, { signal: new AbortController().signal })) setText((before) => before + piece.text)
    setState('Finished')
  }

  return (
    <>
      <form onSubmit={ask} className="flex items-end gap-2">
        <label className="flex-1 text-sm">
          Your question
          <input value={question} onChange={(event) => setQuestion(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-400 px-3 py-2 text-base" />
        </label>
        {state === 'Writing…'
          ? <button type="button" onClick={() => setState('Stopped')} className="rounded-lg border border-black px-4 py-2">Stop</button>
          : <button className="rounded-lg bg-black px-4 py-2 text-white">Ask</button>}
      </form>
      <section aria-label="Answer" className="mt-6 space-y-3 leading-relaxed">{format(text)}</section>
      <p role="status" className="mt-4 text-sm text-gray-600">{state}</p>
    </>
  )
}
