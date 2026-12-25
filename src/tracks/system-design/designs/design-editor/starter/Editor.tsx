import { useEffect, useState } from 'react'
import { join } from './line'

export function Editor({ person }: { person: string }) {
  const [text, setText] = useState('')

  useEffect(() => {
    // TODO: what others write lands at the end, and what you write never leaves this desk.
    const line = join(person, (message) => {
      if (message.type === 'insert') setText((text) => text + message.letter)
    })
    return line.leave
  }, [person])

  return (
    <label className="block text-sm font-medium">
      Headline of {person}
      <input value={text} onChange={(event) => setText(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-400 px-4 py-2 text-lg font-normal" />
    </label>
  )
}
