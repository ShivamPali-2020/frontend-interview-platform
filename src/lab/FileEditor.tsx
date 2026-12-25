import { useRef, useState, type SubmitEvent } from 'react'
import { Folder } from '@/design/Folder'
import type { Files } from '@/lib/content'
import { Editor, languageOf } from './Editor'

const FILE_NAME = /^[\w-]+(\/[\w-]+)*\.tsx?$/

type FileEditorProps = { initial: Files; locked: string[]; /** The one that is open at the start. */ first?: string; compare?: Files; onChange: (files: Files) => void; onRun: () => void }

/** One index tab for each file. Uncontrolled after mount: change `key` to load different files. */
export function FileEditor({ initial, locked, first, compare, onChange, onRun }: FileEditorProps) {
  const files = useRef(initial)
  const [names, setNames] = useState(Object.keys(initial))
  const main = ['App.tsx', 'index.js', 'styles.css', 'script.js'].find((name) => name in initial)!
  // Only an app or a lesson can have more files.
  const grows = main === 'App.tsx' || main === 'index.js'
  const [active, setActive] = useState(first ?? main)
  // Opened editors stay mounted, so each file keeps its undo history and scroll position.
  const [opened, setOpened] = useState([active])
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

  const action = 'text-sm font-semibold text-muted hover:text-ink'
  return (
    <Folder
      label="Files"
      tabs={names}
      value={active}
      onChange={open}
      show={(name) => <span className="font-mono text-xs">{name}{locked.includes(name) && ' (read only)'}</span>}
      className="min-h-[60vh] lg:min-h-0"
      actions={
        grows && <>
          <button className={action} onClick={() => setNaming('new')}>New file</button>
          {!fixed && <button className={action} onClick={() => setNaming('rename')}>Rename</button>}
          {!fixed && <button className={`${action} hover:text-fail`} onClick={remove}>Delete</button>}
        </>
      }
    >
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
              language={languageOf(name)}
              readOnly={locked.includes(name)}
              compare={compare && (compare[name] ?? '')}
              onChange={(code) => update({ ...files.current, [name]: code })}
              onRun={onRun}
            />
          </div>
        ))}
      </div>
    </Folder>
  )
}

type NameFormProps = { label: string; initial: string; taken: string[]; onSubmit: (name: string) => void; onCancel: () => void }

function NameForm({ label, initial, taken, onSubmit, onCancel }: NameFormProps) {
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (name === initial) return onCancel()
    if (!FILE_NAME.test(name)) return setError('Use letters, digits, - or _, and end with .tsx or .ts')
    if (taken.includes(name)) return setError('That file already exists')
    onSubmit(name)
  }

  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel()} className="border-b-[1.5px] border-line px-4 py-3 text-sm">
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
