import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { BriefPanel, List, Results, Section, useCase } from '../Case'
import { Editor } from '../Editor'
import { assignments, type Assignment, type Files } from '../react-lab'
import { FileEditor } from '../react-lab/FileEditor'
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
    'component boundaries, state ownership, props design, hook usage, useEffect misuse, dependency arrays, unnecessary re-renders, memoization trade-offs, context performance, accessibility, loading and error states, API integration, folder structure, TypeScript quality and maintainability',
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
