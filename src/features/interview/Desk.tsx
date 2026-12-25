import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react'
import { Folder } from '@/design/Folder'
import { Editor } from '@/lab/Editor'
import { FileEditor } from '@/lab/FileEditor'
import { LivePreview } from '@/lab/LivePreview'
import { useSandbox } from '@/lab/useSandbox'
import type { Files } from '@/lib/content'
import { saveInterview, type Interview } from '@/lib/db'
import { given, takenBack } from './interview'
import { personOf } from './people'
import { screenOf } from './rounds'
import type { Drawing } from './Whiteboard'

const Whiteboard = lazy(() => import('./Whiteboard'))

/** What one sees on a small screen: the notes, your work, or the app that you build. */
export type Place = 'notes' | 'work' | 'app'
type DeskProps = { interview: Interview; /** On a small screen, your code and your app take turns. */ place: Place; drawing?: Drawing; looking: boolean; speaking: boolean; onOutput: (output: string) => void; onWork: () => void; onRun: () => void }

/** For how long somebody who has just drawn or typed is not to be disturbed, in milliseconds. */
const BUSY = 6000

/** The screen that you and the interviewer share. Nothing of the call ever lies on it. */
export function Desk(props: DeskProps) {
  const worked = useRef(0)
  function work() {
    worked.current = Date.now()
    props.onWork()
  }
  return (
    <section aria-label="Shared screen" className="flex size-full min-h-0 min-w-0 flex-col" onKeyDownCapture={work} onPointerDownCapture={work} onPointerMoveCapture={(e) => e.buttons > 0 && work()}>
      {screenOf(props.interview.topic) === 'project' ? <Project {...props} /> : <Pad {...props} worked={worked} />}
    </section>
  )
}

const Looking = ({ interview, looking }: Pick<DeskProps, 'interview' | 'looking'>) => (
  <p className={`flex items-center gap-2 text-sm font-semibold max-sm:hidden ${looking ? 'text-interviewer' : 'text-muted'}`}>
    <span aria-hidden className={`size-2 rounded-full bg-current ${looking ? 'animate-pulse' : ''}`} />
    {interview.watch ? `${personOf(interview).name} ${looking ? 'is looking' : 'sees this'}` : 'Goes along with your next answer'}
  </p>
)

/** Saves code while you type, and after every pause the lines that you took back. */
function useSaving({ id }: Interview, start: string) {
  const before = useRef(start)
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(pause.current), [])
  return (code: string, lines = code) => {
    void saveInterview(id, { code })
    clearTimeout(pause.current)
    pause.current = setTimeout(() => {
      const gone = takenBack(before.current, lines)
      before.current = lines
      if (gone.length) void saveInterview(id, ({ deleted = [] }) => ({ deleted: [...deleted, ...gone].slice(-40) }))
    }, 3000)
  }
}

type Tool = 'Whiteboard' | 'Editor'

function Pad({ interview, drawing, looking, speaking, onRun, worked }: DeskProps & { worked: RefObject<number> }) {
  const { id, topic, code, board = [], messages } = interview
  const save = useSaving(interview, code)
  const tabs: Tool[] = screenOf(topic) === 'board' ? ['Whiteboard', 'Editor'] : ['Editor']
  const [tab, setTab] = useState(tabs[0]!)
  // Where the interviewer has left something that you have not seen yet.
  const [fresh, setFresh] = useState<Tool>()
  const written = messages.flatMap((message) => given(message).editor ?? [])
  const seen = useRef({ drawing, written: written.length })

  function open(tool: Tool) {
    setTab(tool)
    setFresh((old) => (old === tool ? undefined : old))
  }

  // Whatever they add comes into view, but never while you draw or type somewhere else.
  useEffect(() => {
    const tool = drawing !== seen.current.drawing ? 'Whiteboard' : written.length !== seen.current.written ? 'Editor' : undefined
    seen.current = { drawing, written: written.length }
    if (!tool || tool === tab) return
    if (Date.now() - worked.current > BUSY) open(tool)
    else setFresh(tool)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawing, written.length])

  return (
    <Folder
      label="Shared tools"
      tabs={tabs}
      value={tab}
      onChange={open}
      show={(tool) => <>{tool}{tool === fresh && <span className="ml-2 inline-block size-2 animate-pulse rounded-full bg-interviewer align-middle"><span className="sr-only">, something new</span></span>}</>}
      actions={<Looking interview={interview} looking={looking} />}
      className="flex-1"
    >
      {/* Both stay mounted, so that each keeps its undo history. */}
      <div className="relative min-h-0 flex-1">
        {tabs.length > 1 && (
          <div className={`absolute inset-0 ${tab === 'Whiteboard' ? '' : 'invisible'}`}>
            <Suspense fallback={<p className="p-5 text-sm text-muted">Opening the whiteboard…</p>}>
              <Whiteboard elements={board} name={personOf(interview).name} drawing={drawing} looking={looking} speaking={speaking} onChange={(board, sketch) => void saveInterview(id, { board, sketch })} />
            </Suspense>
          </div>
        )}
        <div className={`absolute inset-0 ${tab === 'Editor' ? '' : 'invisible'}`}>
          <Editor value={code} added={written} language="typescript" onChange={(code) => save(code)} onRun={onRun} />
        </div>
      </div>
      {tab === 'Editor' && <p className="border-t-[1.5px] border-line px-4 py-2 text-sm text-muted">For code, pseudocode or notes. Nothing runs here.</p>}
    </Folder>
  )
}

/** A small app that runs while you type. */
function Project({ interview, place, looking, onOutput, onRun }: DeskProps) {
  const [initial] = useState(() => JSON.parse(interview.code) as Files)
  const linesOf = (files: Files) => Object.values(files).join('\n')
  const save = useSaving(interview, linesOf(initial))
  const sandbox = useSandbox({ page: 'page.html' in initial })
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const output = [...(sandbox.error ? [`Error: ${sandbox.error}`] : []), ...sandbox.logs.slice(-20)].join('\n')

  useEffect(() => {
    sandbox.render(initial)
    return () => clearTimeout(typing.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => onOutput(output), [onOutput, output])

  function change(files: Files) {
    save(JSON.stringify(files), linesOf(files))
    clearTimeout(typing.current)
    typing.current = setTimeout(() => sandbox.render(files), 500)
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-4 max-lg:*:[grid-area:1/1] lg:grid-rows-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:grid-rows-[minmax(0,1fr)]">
      <div className={`grid min-h-0 *:min-h-0! ${place === 'app' ? 'max-lg:invisible' : ''}`}><FileEditor initial={initial} locked={'page.html' in initial ? ['page.html'] : []} onChange={change} onRun={onRun} /></div>
      <Folder label="Your app" tabs={['Live preview']} value="Live preview" actions={<Looking interview={interview} looking={looking} />} className={place === 'work' ? 'max-lg:invisible' : ''}>
        <LivePreview sandbox={sandbox} sizes={'page.html' in initial} />
        {sandbox.logs.length > 0 && <pre aria-label="Console" className="max-h-40 shrink-0 overflow-auto border-t-[1.5px] border-line px-4 py-3 font-mono text-xs whitespace-pre-wrap">{sandbox.logs.slice(-60).join('\n')}</pre>}
      </Folder>
    </div>
  )
}
