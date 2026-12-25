import { useState, type SubmitEvent } from 'react'
import { Answer } from './Answer'
import { useAnswer } from './useAnswer'

export function Assistant() {
  const [question, setQuestion] = useState('When do I get my deposit back?')
  const { text, state, isWriting, ask, stop, goOn } = useAnswer()

  function submit(event: SubmitEvent) {
    event.preventDefault()
    ask(question)
  }

  return (
    <>
      <form onSubmit={submit} className="flex items-end gap-2">
        <label className="flex-1 text-sm">
          Your question
          <input value={question} onChange={(event) => setQuestion(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-400 px-3 py-2 text-base" />
        </label>
        <button className="rounded-lg bg-black px-4 py-2 text-white">Ask</button>
        {isWriting && <button type="button" onClick={stop} className="rounded-lg border border-black px-4 py-2">Stop</button>}
      </form>
      <Answer text={text} />
      {state === 'Broken'
        ? <p role="alert" className="mt-4 text-sm text-red-700">The answer broke off <button onClick={goOn} className="ml-2 underline">Go on</button></p>
        : <p role="status" className="mt-4 text-sm text-gray-600">{state}</p>}
    </>
  )
}
