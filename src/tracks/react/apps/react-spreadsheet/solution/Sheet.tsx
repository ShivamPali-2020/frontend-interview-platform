import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { COLUMNS, ROWS, start } from './data'
import { oneRowDown, resultsOf, type Texts } from './results'
import { useHistory } from './useHistory'

/** The cell so many steps away, but never outside of the sheet. */
function neighbour(cell: string, right: number, down: number) {
  const column = Math.min(Math.max(COLUMNS.indexOf(cell[0]!) + right, 0), COLUMNS.length - 1)
  const row = Math.min(Math.max(Number(cell.slice(1)) + down, 1), ROWS)
  return `${COLUMNS[column]}${row}`
}

export function Sheet() {
  const texts = useHistory<Texts>(start)
  const [chosen, setChosen] = useState('A1')
  // What stands in the field, or nothing if no cell is being edited.
  const [draft, setDraft] = useState<string | null>(null)
  const chosenElement = useRef<HTMLDivElement>(null)
  const hasFocus = useRef(false)
  const resultOf = useMemo(() => resultsOf(texts.now), [texts.now])

  // The focus follows the chosen cell, but only if it is in the sheet already.
  useLayoutEffect(() => {
    if (draft === null && hasFocus.current) chosenElement.current?.focus()
  }, [chosen, draft])

  function save(cell: string, text: string) {
    if (text !== (texts.now[cell] ?? '')) texts.change({ ...texts.now, [cell]: text })
  }

  function finish(text = draft) {
    if (text !== null) save(chosen, text)
    setDraft(null)
  }

  function choose(cell: string) {
    hasFocus.current = true
    if (cell !== chosen) finish()
    setChosen(cell)
  }

  function onFieldKey(event: KeyboardEvent) {
    event.stopPropagation()
    if (event.key === 'Enter') {
      finish()
      setChosen(neighbour(chosen, 0, 1))
    } else if (event.key === 'Escape') setDraft(null)
  }

  function onCellKey(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const step = steps[event.key]
    const key = event.key.toLowerCase()
    if (event.ctrlKey || event.metaKey) {
      if (key === 'z') event.shiftKey ? texts.redo() : texts.undo()
      else if (key === 'd') Number(chosen.slice(1)) > 1 && save(chosen, oneRowDown(texts.now[neighbour(chosen, 0, -1)] ?? ''))
      else return
    } else if (step) setChosen(neighbour(chosen, ...step))
    else if (event.key === 'Enter') setDraft(texts.now[chosen] ?? '')
    else if (event.key === 'Delete' || event.key === 'Backspace') save(chosen, '')
    else if (/^[\p{L}\p{N}=]$/u.test(event.key)) setDraft(event.key)
    else return
    event.preventDefault()
  }

  return (
    <div role="grid" aria-label="Sheet" className="inline-block rounded border border-gray-300" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) hasFocus.current = false }}>
      {Array.from({ length: ROWS }, (_, row) => (
        <div key={row} role="row" className="flex">
          {COLUMNS.map((column) => {
            const cell = `${column}${row + 1}`
            const isChosen = cell === chosen
            const editing = isChosen && draft !== null
            return (
              <div
                key={cell}
                ref={isChosen ? chosenElement : undefined}
                role="gridcell"
                aria-label={cell}
                aria-selected={isChosen}
                tabIndex={isChosen ? 0 : -1}
                className="h-9 w-32 overflow-hidden border border-gray-200 px-2 py-1 whitespace-nowrap outline-none aria-selected:ring-2 aria-selected:ring-blue-600"
                onFocus={() => void (hasFocus.current = true)}
                onClick={() => choose(cell)}
                onDoubleClick={() => setDraft(texts.now[cell] ?? '')}
                onKeyDown={editing ? undefined : onCellKey}
              >
                {editing ? (
                  <input
                    autoFocus
                    aria-label={`Edit ${cell}`}
                    className="w-full outline-none"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={onFieldKey}
                    onBlur={() => finish()}
                  />
                ) : resultOf(cell)}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
