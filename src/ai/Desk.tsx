import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { saveInterview, type Interview } from '../db'
import { Editor } from '../Editor'
import type { Files } from '../react-lab'
import { FileEditor } from '../react-lab/FileEditor'
import { LivePreview } from '../react-lab/LivePreview'
import { useSandbox } from '../react-lab/useSandbox'
import { given, takenBack } from './interview'
import { interviewerName, screenOf } from './rounds'
import type { Drawing } from './Whiteboard'

const Whiteboard = lazy(() => import('./Whiteboard'))

type DeskProps = { interview: Interview; drawing?: Drawing; looking: boolean; speaking: boolean; onOutput: (output: string) => void; onWork: () => void; onRun: () => void }

/** The screen that you and the interviewer share. */
export const Desk = (props: DeskProps) => (
  <section
    aria-label="Shared screen"
    className="flex min-h-0 flex-col max-lg:h-[80vh] max-lg:border-t max-lg:border-line"
    onKeyDownCapture={props.onWork}
    onPointerMoveCapture={(e) => e.buttons > 0 && props.onWork()}
  >
    {screenOf(props.interview.topic) === 'project' ? <Project {...props} /> : <Pad {...props} />}
  </section>
)

const Bar = ({ interview, looking, height = 'min-h-14', children }: Pick<DeskProps, 'interview' | 'looking'> & { height?: string; children: ReactNode }) => (
  <div className={`flex ${height} shrink-0 items-center gap-1 border-b border-line px-4 text-sm`}>
    {children}
    <p role="status" className={`ml-auto flex items-center gap-2 ${looking ? 'text-accent' : 'text-faint'}`}>
      <motion.span aria-hidden className="size-1.5 rounded-full bg-current" animate={{ opacity: looking ? [0.2, 1, 0.2] : 1 }} transition={{ duration: 1.2, repeat: looking ? Infinity : 0 }} />
      {interview.watch ? `${interviewerName(interview)} ${looking ? 'is looking' : 'sees this'}` : 'Goes along with your next answer'}
    </p>
  </div>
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

function Pad({ interview, drawing, looking, speaking, onRun }: DeskProps) {
  const { id, topic, code, board = [], messages } = interview
  const save = useSaving(interview, code)
  const tabs = screenOf(topic) === 'board' ? (['Whiteboard', 'Editor'] as const) : (['Editor'] as const)
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0])
  // The editor opens again with the new text whenever the interviewer wrote into it.
  const written = messages.filter((message) => given(message).editor).length
  const [last, setLast] = useState({ drawing, written })
  if (last.drawing !== drawing || last.written !== written) {
    setLast({ drawing, written })
    setTab(last.drawing !== drawing ? 'Whiteboard' : 'Editor')
  }

  return (
    <>
      <Bar interview={interview} looking={looking}>
        {tabs.map((name) => (tabs.length > 1 ? (
          <button key={name} aria-pressed={name === tab} onClick={() => setTab(name)} className={`rounded-full px-3 py-1.5 ${name === tab ? 'bg-raised text-ink' : 'text-muted hover:text-ink'}`}>{name}</button>
        ) : <p key={name} className="text-muted">Shared editor for code, pseudocode or notes. Nothing runs here.</p>))}
      </Bar>
      {/* Both stay mounted, so that each keeps its undo history. */}
      <div className="relative min-h-0 flex-1">
        {tabs.length > 1 && (
          <div className={`absolute inset-0 ${tab === 'Whiteboard' ? '' : 'invisible'}`}>
            <Suspense fallback={<p className="p-5 text-sm text-muted">Opening the whiteboard…</p>}>
              <Whiteboard elements={board} name={interviewerName(interview)} drawing={drawing} looking={looking} speaking={speaking} onChange={(board, sketch) => void saveInterview(id, { board, sketch })} />
            </Suspense>
          </div>
        )}
        <div className={`absolute inset-0 ${tab === 'Editor' ? '' : 'invisible'}`}>
          <Editor key={written} value={code} language="typescript" onChange={(code) => save(code)} onRun={onRun} />
        </div>
      </div>
    </>
  )
}

/** A small app that runs while you type. */
function Project({ interview, looking, onOutput, onRun }: DeskProps) {
  const [initial] = useState(() => JSON.parse(interview.code) as Files)
  const linesOf = (files: Files) => Object.values(files).join('\n')
  const save = useSaving(interview, linesOf(initial))
  const sandbox = useSandbox()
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
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:grid-rows-[minmax(0,1fr)]">
      <div className="flex min-h-0 flex-col border-line max-xl:border-b xl:border-r">
        <FileEditor initial={initial} locked={[]} onChange={change} onRun={onRun} />
      </div>
      <div className="flex min-h-0 flex-col">
        {/* As high as the tabs of the files. */}
        <Bar interview={interview} looking={looking} height="min-h-[49px]"><p className="text-muted">Live preview</p></Bar>
        <LivePreview sandbox={sandbox} />
        {sandbox.logs.length > 0 && <pre aria-label="Console" className="max-h-40 shrink-0 overflow-auto border-t border-line bg-panel px-4 py-3 font-mono text-xs whitespace-pre-wrap">{sandbox.logs.slice(-60).join('\n')}</pre>}
      </div>
    </div>
  )
}
