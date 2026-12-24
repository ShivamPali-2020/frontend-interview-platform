import { motion } from 'motion/react'
import { useId, useRef, useState, type FormEvent } from 'react'
import type { Files } from '.'
import { Editor } from '../Editor'

const FILE_NAME = /^[\w-]+(\/[\w-]+)*\.tsx?$/

type FileEditorProps = { initial: Files; locked: string[]; compare?: Files; onChange: (files: Files) => void; onRun: () => void }

/** Uncontrolled after mount: change `key` to load different files. */
export function FileEditor({ initial, locked, compare, onChange, onRun }: FileEditorProps) {
  const files = useRef(initial)
  const tab = useId()
  const [names, setNames] = useState(Object.keys(initial))
  const main = 'App.tsx' in initial ? 'App.tsx' : 'index.js'
  const [active, setActive] = useState(main)
  // Opened editors stay mounted, so each file keeps its undo history and scroll position.
  const [opened, setOpened] = useState([main])
  const [naming, setNaming] = useState<'new' | 'rename'>()
  const fixed = active === main || locked.includes(active)

  function update(next: Files) {
    files.current = next
    setNames(Object.keys(next))
    onChange(next)
  }

  function open(name: string) {
    setActive(name)
    setOpened((o) => (o.includes(name) ? o : [...o, name]))
  }

  function submitName(name: string) {
    if (naming === 'new') {
      update({ ...files.current, [name]: '' })
    } else {
      // Rebuilt in order, so the tab stays where it was.
      update(Object.fromEntries(Object.entries(files.current).map(([key, code]) => [key === active ? name : key, code])))
      setOpened((o) => o.filter((n) => n !== active))
    }
    open(name)
    setNaming(undefined)
  }

  function remove() {
    if (!confirm(`Delete ${active}?`)) return
    const { [active]: _removed, ...rest } = files.current
    update(rest)
    setOpened((o) => o.filter((n) => n !== active))
    open(main)
  }

  return (
    <>
      <div className="flex min-h-[49px] shrink-0 items-center gap-1 border-b border-line px-2 text-sm">
        <div className="mr-auto flex overflow-x-auto" role="group" aria-label="Files">
          {names.map((name) => (
            <button key={name} aria-pressed={name === active} onClick={() => open(name)} className={`relative px-3 py-3 font-mono text-xs whitespace-nowrap ${name === active ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              {name}
              {locked.includes(name) && <span className="text-faint"> (read only)</span>}
              {name === active && <motion.span layoutId={tab} className="absolute inset-x-2 bottom-0 h-0.5 bg-accent" />}
            </button>
          ))}
        </div>
        <button className="shrink-0 px-2 text-muted hover:text-ink" onClick={() => setNaming('new')}>New file</button>
        {!fixed && (
          <>
            <button className="shrink-0 px-2 text-muted hover:text-ink" onClick={() => setNaming('rename')}>Rename</button>
            <button className="shrink-0 px-2 text-muted hover:text-fail" onClick={remove}>Delete</button>
          </>
        )}
      </div>
      {naming && (
        <NameForm
          key={naming}
          label={naming === 'new' ? 'New file name, such as components/Button.tsx' : 'New name. Imports are not updated for you'}
          initial={naming === 'new' ? '' : active}
          taken={names}
          onSubmit={submitName}
          onCancel={() => setNaming(undefined)}
        />
      )}
      <div className="relative min-h-0 flex-1">
        {opened.map((name) => (
          <div key={name} className={`absolute inset-0 ${name === active ? '' : 'invisible'}`}>
            <Editor
              value={files.current[name] ?? ''}
              language="typescript"
              readOnly={locked.includes(name)}
              compare={compare && (compare[name] ?? '')}
              onChange={(code) => update({ ...files.current, [name]: code })}
              onRun={onRun}
            />
          </div>
        ))}
      </div>
    </>
  )
}

type NameFormProps = { label: string; initial: string; taken: string[]; onSubmit: (name: string) => void; onCancel: () => void }

function NameForm({ label, initial, taken, onSubmit, onCancel }: NameFormProps) {
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (name === initial) return onCancel()
    if (!FILE_NAME.test(name)) return setError('Use letters, digits, - or _, and end with .tsx or .ts')
    if (taken.includes(name)) return setError('That file already exists')
    onSubmit(name)
  }

  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel()} className="border-b border-line bg-panel px-4 py-3 text-sm">
      <label htmlFor="file-name" className="text-muted">{label}</label>
      <div className="mt-2 flex gap-2">
        <input id="file-name" autoFocus className="field min-w-0 flex-1 py-1.5 font-mono" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary">Save</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
      {error && <p role="alert" className="mt-2 text-fail">{error}</p>}
    </form>
  )
}
