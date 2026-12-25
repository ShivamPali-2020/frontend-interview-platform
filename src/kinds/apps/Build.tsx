import { use, useEffect, useMemo, useRef, useState } from 'react'
import { Folder } from '@/design/Folder'
import { List, Section } from '@/design/Text'
import { BriefPanel, type Review } from '@/lab/BriefPanel'
import { Editor } from '@/lab/Editor'
import { FileEditor } from '@/lab/FileEditor'
import { LivePreview } from '@/lab/LivePreview'
import { Results } from '@/lab/Results'
import { useCase } from '@/lab/useCase'
import { useSandbox } from '@/lab/useSandbox'
import type { Files } from '@/lib/content'
import type { Card } from '@/lib/registry'
import { loadApp, loadSolution } from './load'

const parse = (code: string) => JSON.parse(code) as Files

const review: Review = {
  subject: 'React solution',
  criteria:
    'component boundaries, state ownership, props design, hook usage, useEffect misuse, dependency arrays, unnecessary re-renders, memoization trade-offs, context performance, accessibility, loading and error states, API integration, folder structure, TypeScript quality and maintainability',
  show: (code) => Object.entries(parse(code)).map(([file, source]) => `${file}\n\`\`\`tsx\n${source}\n\`\`\``).join('\n\n'),
}

export default function Build({ card }: { card: Card }) {
  const app = use(loadApp(card))
  // Several files are saved as one JSON draft, so storage works the same as for problems.
  const starter = useMemo(() => JSON.stringify(app.starter), [app])
  const state = useCase(app.slug, starter)
  const sandbox = useSandbox()
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const doc = state?.doc

  useEffect(() => {
    if (doc) sandbox.render(parse(doc.code))
    return () => clearTimeout(typing.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc])

  function change(files: Files) {
    state!.edit(JSON.stringify(files))
    clearTimeout(typing.current)
    typing.current = setTimeout(() => sandbox.render(files), 500)
  }

  function submit() {
    clearTimeout(typing.current)
    return state!.submit((code, stage) => sandbox.check(parse(code), app.tests, stage))
  }

  return (
    <div data-full className="workspace lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]">
      <BriefPanel
        item={app}
        state={state}
        review={review}
        contract={<Section title="What the checks look for"><List items={app.screen} /></Section>}
        reference={<Reference card={card} />}
      />
      {state && (
        <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:grid-rows-[minmax(0,1fr)]">
          <FileEditor key={state.doc.version} initial={parse(state.doc.code)} locked={app.locked} onChange={change} onRun={submit} />
          <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[24rem_auto] gap-4 lg:grid-rows-[minmax(0,3fr)_minmax(0,2fr)]">
            <Folder
              label="Your app"
              tabs={['Preview']}
              value="Preview"
              show={() => (state.running ? 'Checks are using your app' : 'Live preview')}
              actions={
                <>
                  <button className="btn" onClick={() => state.replace(starter)}>Reset</button>
                  <button className="btn-primary" onClick={submit} disabled={state.running}>{state.running ? 'Running…' : 'Run checks ⌘↵'}</button>
                </>
              }
            >
              <LivePreview sandbox={sandbox} busy={state.running} />
            </Folder>
            <Results result={state.result} running={state.running} solved={state.progress.unlocked} />
          </div>
        </div>
      )}
    </div>
  )
}

function Reference({ card }: { card: Card }) {
  const files = use(loadSolution(card))
  const [active, setActive] = useState('App.tsx')
  return (
    <Folder label="Solution files" tabs={Object.keys(files)} value={active} onChange={setActive} show={(name) => <span className="font-mono text-xs">{name}</span>}>
      <div className="h-[28rem]"><Editor key={active} value={files[active]!} language="typescript" readOnly /></div>
    </Folder>
  )
}
