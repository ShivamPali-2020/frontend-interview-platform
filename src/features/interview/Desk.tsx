import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Folder } from '@/design/Folder'
import { Editor } from '@/lab/Editor'
import { FileEditor } from '@/lab/FileEditor'
import { LivePreview } from '@/lab/LivePreview'
import { useSandbox } from '@/lab/useSandbox'
import type { Files } from '@/lib/content'
import { saveInterview, type Interview } from '@/lib/db'
import { given, takenBack } from './interview'
import { interviewerName, screenOf } from './rounds'
import type { Drawing } from './Whiteboard'

const Whiteboard = lazy(() => import('./Whiteboard'))

type DeskProps = { interview: Interview; drawing?: Drawing; looking: boolean; speaking: boolean; onOutput: (output: string) => void; onWork: () => void; onRun: () => void }

/** The screen that you and the interviewer share. */
export const Desk = (props: DeskProps) => (
  <section
    aria-label="Shared screen"
    className="flex min-h-0 min-w-0 flex-col max-lg:min-h-[80vh]"
    onKeyDownCapture={props.onWork}
    onPointerMoveCapture={(e) => e.buttons > 0 && props.onWork()}
  >
    {screenOf(props.interview.topic) === 'project' ? <Project {...props} /> : <Pad {...props} />}
  </section>
)

const Looking = ({ interview, looking }: Pick<DeskProps, 'interview' | 'looking'>) => (
  <p role="status" className={`flex items-center gap-2 text-sm font-semibold ${looking ? 'text-interviewer' : 'text-muted'}`}>
    <motion.span aria-hidden className="size-2 rounded-full bg-current" animate={{ opacity: looking ? [0.2, 1, 0.2] : 1 }} transition={{ duration: 1.2, repeat: looking ? Infinity : 0 }} />
    {interview.watch ? `${interviewerName(interview)} ${looking ? 'is looking' : 'sees this'}` : 'Goes along with your next answer'}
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

function Pad({ interview, drawing, looking, speaking, onRun }: DeskProps) {
  const { id, topic, code, board = [], messages } = interview
  const save = useSaving(interview, code)
  const tabs: ('Whiteboard' | 'Editor')[] = screenOf(topic) === 'board' ? ['Whiteboard', 'Editor'] : ['Editor']
  const [tab, setTab] = useState(tabs[0]!)
  // The editor opens again with the new text whenever the interviewer wrote into it.
  const written = messages.filter((message) => given(message).editor).length
  const [last, setLast] = useState({ drawing, written })
  if (last.drawing !== drawing || last.written !== written) {
    setLast({ drawing, written })
    setTab(last.drawing !== drawing ? 'Whiteboard' : 'Editor')
  }

  return (
    <Folder label="Shared tools" tabs={tabs} value={tab} onChange={setTab} actions={<Looking interview={interview} looking={looking} />} className="flex-1">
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
      {tab === 'Editor' && <p className="border-t-[1.5px] border-line px-4 py-2 text-sm text-muted">For code, pseudocode or notes. Nothing runs here.</p>}
    </Folder>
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
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-rows-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:grid-rows-[minmax(0,1fr)]">
      <FileEditor initial={initial} locked={[]} onChange={change} onRun={onRun} />
      <Folder label="Your app" tabs={['Live preview']} value="Live preview" actions={<Looking interview={interview} looking={looking} />} className="max-lg:min-h-96">
        <LivePreview sandbox={sandbox} />
        {sandbox.logs.length > 0 && <pre aria-label="Console" className="max-h-40 shrink-0 overflow-auto border-t-[1.5px] border-line px-4 py-3 font-mono text-xs whitespace-pre-wrap">{sandbox.logs.slice(-60).join('\n')}</pre>}
      </Folder>
    </div>
  )
}
