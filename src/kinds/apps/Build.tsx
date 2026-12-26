import { use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Folder } from '@/design/Folder'
import { List, Section } from '@/design/Text'
import { DefendIt } from '@/features/interview/Ring'
import { BriefPanel, type Review } from '@/lab/BriefPanel'
import { Editor, languageOf } from '@/lab/Editor'
import { FileEditor } from '@/lab/FileEditor'
import { LivePreview } from '@/lab/LivePreview'
import { Results } from '@/lab/Results'
import { useCase } from '@/lab/useCase'
import { useSandbox } from '@/lab/useSandbox'
import type { Files } from '@/lib/content'
import type { Card } from '@/lib/registry'
import { loadApp, loadSolution } from './load'

const parse = (code: string) => JSON.parse(code) as Files

const show = (code: string) => Object.entries(parse(code)).map(([file, source]) => `${file}\n\`\`\`${file.split('.').at(-1)}\n${source}\n\`\`\``).join('\n\n')

const app: Review = {
  subject: 'React solution',
  criteria:
    'component boundaries, state ownership, props design, hook usage, useEffect misuse, dependency arrays, unnecessary re-renders, memoization trade-offs, context performance, accessibility, loading and error states, API integration, folder structure, TypeScript quality and maintainability',
  show,
}
const page: Review = {
  subject: 'CSS',
  criteria:
    'whether it repairs the cause or hides the symptom, the choice of layout (normal flow, flexbox, grid, positioning), what happens with longer texts, other languages, larger fonts and other widths, the cascade and specificity, fixed numbers and !important, accessibility, browser support and maintainability',
  show,
}
const repair: Review = {
  subject: 'repair of a broken app',
  criteria:
    'whether it repairs the cause or hides the symptom, whether the same mistake is left in another place, what else the change does, how small and readable it is, what happens when something fails or answers late, what it cleans up, and which test would have caught the mistake',
  show,
}

type BuildProps = { card: Card; /** For an incident: what is known about it. */ evidence?: ReactNode; /** What you write when it is over. */ report?: ReactNode }

/** An app with several files, or a page with its CSS. */
export default function Build({ card, evidence, report }: BuildProps) {
  const item = use(loadApp(card))
  const isPage = 'page.html' in item.starter
  // Several files are saved as one JSON draft, so storage works the same as for problems.
  const starter = useMemo(() => JSON.stringify(item.starter), [item])
  const state = useCase(item.slug, starter)
  const sandbox = useSandbox({ page: isPage })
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
    return state!.submit((code, stage) => sandbox.check(parse(code), item.tests, stage))
  }

  return (
    <div data-full className="workspace lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]">
      <BriefPanel
        item={item}
        state={state}
        review={isPage ? page : evidence ? repair : app}
        evidence={evidence}
        report={report}
        contract={<Section title={isPage ? 'What the checks measure' : 'What the checks look for'}><List items={item.screen} /></Section>}
        reference={<Reference card={card} marked={!!evidence} />}
      />
      {state && (
        <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:grid-rows-[minmax(0,1fr)]">
          <FileEditor key={state.doc.version} initial={parse(state.doc.code)} locked={item.locked} onChange={change} onRun={submit} />
          <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[24rem_auto] gap-4 lg:max-xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:max-xl:grid-rows-[minmax(0,1fr)] xl:grid-rows-[minmax(0,3fr)_minmax(0,2fr)]">
            <Folder
              label={isPage ? 'Your page' : 'Your app'}
              tabs={['Preview']}
              value="Preview"
              show={() => (state.running ? `Checks are ${isPage ? 'measuring your page' : 'using your app'}` : 'Live preview')}
              actions={
                <>
                  <button className="btn" onClick={() => state.replace(starter)}>Reset</button>
                  <button className="btn-primary" onClick={submit} disabled={state.running}>{state.running ? 'Running…' : 'Run checks ⌘↵'}</button>
                </>
              }
            >
              <LivePreview sandbox={sandbox} busy={state.running} sizes={isPage} />
            </Folder>
            <Results result={state.result} running={state.running} solved={state.progress.unlocked} next={state.progress.solved && card.kind !== 'designs' && <DefendIt slug={item.slug} />} />
          </div>
        </div>
      )}
    </div>
  )
}

/** With `marked`, one sees which lines have changed. */
function Reference({ card, marked }: { card: Card; marked: boolean }) {
  const { starter } = use(loadApp(card))
  const files = use(loadSolution(card))
  const [active, setActive] = useState(Object.keys(files).find((name) => files[name] !== starter[name])!)
  return (
    <Folder label="Solution files" tabs={Object.keys(files)} value={active} onChange={setActive} show={(name) => <span className="font-mono text-xs">{name}</span>}>
      <div className="h-[28rem]"><Editor key={active} value={files[active]!} language={languageOf(active)} compare={marked ? (starter[active] ?? '') : undefined} readOnly /></div>
    </Folder>
  )
}
