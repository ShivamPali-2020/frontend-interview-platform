import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { tiltOf } from '@/design/board'
import { deleteNote, saveNote, type Sticky } from '@/lib/db'
import type { Colour } from '@/lib/registry'

const COLOURS: Colour[] = ['green', 'yellow', 'pink', 'blue', 'violet']

/** A sticky note that you write yourself. Drag it at its edge, and it is saved where you drop it. */
export function OwnNote({ note, view }: { note: Sticky; view: RefObject<{ scale: number }> }) {
  const [text, setText] = useState(note.text)
  const [place, setPlace] = useState({ x: note.x, y: note.y })
  const [dropped, setDropped] = useState(0)
  const held = useRef<{ x: number; y: number }>(undefined)
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latest = useRef(text)
  // Whatever you wrote last is saved, also when you leave at once.
  useEffect(() => () => {
    if (!typing.current) return
    clearTimeout(typing.current)
    void saveNote({ ...note, text: latest.current })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = (changes: Partial<Sticky>) => void saveNote({ ...note, ...place, text: latest.current, ...changes })

  function write(next: string) {
    setText((latest.current = next))
    clearTimeout(typing.current)
    typing.current = setTimeout(() => {
      typing.current = undefined
      save({})
    }, 400)
  }
  function take(event: PointerEvent) {
    event.stopPropagation()
    if (event.target !== event.currentTarget) return
    held.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent) {
    const { x, y } = held.current ?? {}
    if (x === undefined || y === undefined) return
    event.stopPropagation()
    held.current = { x: event.clientX, y: event.clientY }
    setPlace((now) => ({ x: now.x + (event.clientX - x) / view.current.scale, y: now.y + (event.clientY - y) / view.current.scale }))
  }
  function drop() {
    if (!held.current) return
    held.current = undefined
    setDropped(dropped + 1)
    save({})
  }

  return (
    <div className="absolute" style={{ left: place.x, top: place.y }}>
      {/* A new key lets it bounce again. */}
      <div key={dropped} data-note={note.colour} onPointerDown={take} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} className={`note group w-52 cursor-grab touch-none p-4! active:cursor-grabbing ${dropped ? 'dropped' : 'stick'}`} style={{ '--tilt': `${tiltOf(note.id)}deg` } as React.CSSProperties}>
        <textarea
          aria-label="Your note"
          placeholder="Write something"
          autoFocus={!note.text}
          rows={4}
          className="hand w-full resize-none bg-transparent text-2xl leading-7 select-text placeholder:text-pen/50 focus:outline-none"
          value={text}
          onChange={(e) => write(e.target.value)}
        />
        <div className="mt-1 flex items-center gap-1.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
          {COLOURS.map((colour) => (
            <button key={colour} data-note={colour} aria-label={`Make it ${colour}`} aria-pressed={colour === note.colour} onClick={() => save({ colour })} className="size-5 rounded-full border-[1.5px] border-pen bg-note aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-pen" />
          ))}
          <button className="ml-auto text-sm font-semibold underline" onClick={() => (text.trim() && !confirm('Delete this note?')) || void deleteNote(note.id)}>Delete</button>
        </div>
      </div>
    </div>
  )
}
