import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createText } from './createText'
import { inOrder, visible, type Letter } from './text'

const wordsOf = (letters: Letter[]) => letters.map(({ letter }) => letter).join('')

export function Editor({ person }: { person: string }) {
  const [store] = useState(() => createText(person))
  const { text, mine } = useSyncExternalStore(store.subscribe, store.get)
  const field = useRef<HTMLInputElement>(null)
  const shown = useRef<Letter[]>([])
  useEffect(() => store.start(), [store])

  // The browser moves the cursor to the end when a text changes from outside. So it goes back after the letter where it was.
  useLayoutEffect(() => {
    const input = field.current!
    const left = [input.selectionStart!, input.selectionEnd!].map((at) => shown.current[at - 1]?.id)
    shown.current = visible(text)
    const value = wordsOf(shown.current)
    if (input.value === value) return
    input.value = value
    if (document.activeElement !== input) return
    const all = inOrder(text)
    // The letter may be gone meanwhile. Its place is still there.
    const [start, end] = left.map((id) => all.slice(0, all.findIndex((letter) => letter.id === id) + 1).filter(({ id }) => !text.removed.has(id)).length)
    input.setSelectionRange(start!, end!)
  }, [text])

  return (
    <div className="flex items-end gap-3">
      <label className="flex-1 text-sm font-medium">
        Headline of {person}
        <input ref={field} onChange={(event) => store.write(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-400 px-4 py-2 text-lg font-normal" />
      </label>
      <button aria-label={`Undo of ${person}`} disabled={!mine.length} onClick={store.undo} className="rounded-lg border border-gray-400 px-4 py-2.5 disabled:opacity-40">Undo</button>
    </div>
  )
}
