import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { BriefPanel, List, Results, Section, useCase } from '../Case'
import { Editor } from '../Editor'
import { assignments, type Assignment, type Files } from '../react-lab'
import { useSandbox } from '../react-lab/useSandbox'
import { hue } from '../Scene'

export default function AssignmentPage() {
  const { slug } = useParams()
  const assignment = assignments.find((a) => a.slug === slug)
  if (!assignment) return <p className="p-6 text-muted">That assignment does not exist.</p>
  return <Workspace key={assignment.slug} assignment={assignment} />
}

const parse = (code: string) => JSON.parse(code) as Files

const review = {
  subject: 'React solution',
  criteria:
    'component boundaries, state ownership, props design, hook usage, useEffect misuse, dependency arrays, unnecessary re-renders, memoization trade-offs, accessibility, loading and error states, folder structure, TypeScript quality and maintainability',
  show: (code: string) =>
    Object.entries(parse(code)).map(([file, source]) => `${file}\n\`\`\`tsx\n${source}\n\`\`\``).join('\n\n'),
}

function Workspace({ assignment }: { assignment: Assignment }) {
  // Several files are saved as one JSON draft, so storage works the same as for missions.
  const starter = useMemo(() => JSON.stringify(assignment.starter), [assignment])
  const state = useCase(assignment.slug, starter)
  const sandbox = useSandbox()
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const doc = state?.doc

  useEffect(() => {
    if (doc) sandbox.render(parse(doc.code))
    return () => clearTimeout(typing.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc])

  if (!state || !doc) return null
  const { running, result, progress } = state

  function change(files: Files) {
    state!.edit(JSON.stringify(files))
    clearTimeout(typing.current)
    typing.current = setTimeout(() => sandbox.render(files), 500)
  }

  function submit() {
    clearTimeout(typing.current)
    return state!.submit((code, stage) => sandbox.check(parse(code), assignment.tests, stage))
  }

  return (
    <div style={hue(assignment.slug)} className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]">
      <BriefPanel
        item={assignment}
        state={state}
        review={review}
        contract={<Section title="What the checks look for"><List items={assignment.screen} /></Section>}
        reference={<Reference files={assignment.solution} />}
      />
      <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:grid-rows-[minmax(0,1fr)]">
        <section className="flex min-h-[60vh] flex-col border-line lg:min-h-0 xl:border-r">
          <FileEditor key={doc.version} initial={parse(doc.code)} locked={assignment.locked} onChange={change} onRun={submit} />
        </section>
        <section className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_24rem_auto] lg:grid-rows-[auto_minmax(0,3fr)_minmax(0,2fr)]">
          <div className="flex items-center gap-3 border-b border-line px-4 py-2 text-sm max-xl:border-t">
            <span className="mr-auto text-muted">{running ? 'Checks are using your app' : 'Live preview'}</span>
            <button className="btn" onClick={() => state.replace(starter)}>Reset</button>
            <motion.button whileTap={{ scale: 0.95 }} className="btn-primary" onClick={submit} disabled={running}>{running ? 'Running…' : 'Run checks ⌘↵'}</motion.button>
          </div>
          <div className="relative min-h-0 bg-white">
            <iframe {...sandbox.frame} key={sandbox.frame.key} title="Live preview" className="size-full" />
            {sandbox.error && !running && (
              <pre role="alert" className="absolute inset-x-0 bottom-0 max-h-full overflow-auto border-t border-line bg-panel p-4 font-mono text-xs whitespace-pre-wrap text-fail">{sandbox.error}</pre>
            )}
          </div>
          <Results result={result} running={running} solved={progress.unlocked} />
        </section>
      </div>
    </div>
  )
}

const FILE_NAME = /^[\w-]+(\/[\w-]+)*\.tsx?$/

type FileEditorProps = { initial: Files; locked: string[]; onChange: (files: Files) => void; onRun: () => void }

function FileEditor({ initial, locked, onChange, onRun }: FileEditorProps) {
  const files = useRef(initial)
  const [names, setNames] = useState(Object.keys(initial))
  const [active, setActive] = useState('App.tsx')
  // Opened editors stay mounted, so each file keeps its undo history and scroll position.
  const [opened, setOpened] = useState(['App.tsx'])
  const [naming, setNaming] = useState<'new' | 'rename'>()
  const fixed = active === 'App.tsx' || locked.includes(active)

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
    open('App.tsx')
  }

  return (
    <>
      <div className="flex min-h-[49px] shrink-0 items-center gap-1 border-b border-line px-2 text-sm">
        <div className="mr-auto flex overflow-x-auto" role="group" aria-label="Files">
          {names.map((name) => (
            <button key={name} aria-pressed={name === active} onClick={() => open(name)} className={`relative px-3 py-3 font-mono text-xs whitespace-nowrap ${name === active ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              {name}
              {locked.includes(name) && <span className="text-faint"> (read only)</span>}
              {name === active && <motion.span layoutId="file" className="absolute inset-x-2 bottom-0 h-0.5 bg-accent" />}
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

function Reference({ files }: { files: Files }) {
  const [active, setActive] = useState('App.tsx')
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div className="flex overflow-x-auto border-b border-line" role="group" aria-label="Solution files">
        {Object.keys(files).map((name) => (
          <button key={name} aria-pressed={name === active} onClick={() => setActive(name)} className={`px-3 py-2 font-mono text-xs whitespace-nowrap ${name === active ? 'bg-raised text-ink' : 'text-muted hover:text-ink'}`}>{name}</button>
        ))}
      </div>
      <div className="h-[28rem]"><Editor key={active} value={files[active]!} language="typescript" readOnly /></div>
    </div>
  )
}
