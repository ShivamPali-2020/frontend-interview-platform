import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { Fragment, useEffect, useId, useState } from 'react'
import { Rich } from '@/design/Text'

/** Five kinds of moving pictures. Chapters only provide the data. */
export type Visual =
  /** Things that move between places. An item that starts with "!" went wrong, "+" went right. */
  | { kind: 'steps'; lanes: string[]; frames: { note: string; at: string[][] }[] }
  /** A component tree and what renders after an event. */
  | { kind: 'tree'; nodes: [name: string, parent?: string][]; events: { label: string; state?: string; renders: string[]; note: string }[] }
  /** Work over time. */
  | { kind: 'timeline'; unit: string; runs: { label: string; note: string; mark?: [label: string, at: number]; bars: [label: string, from: number, to: number, tone?: 'good' | 'bad'][] }[] }
  /** The same files in different folders. `changed` lists the file names one task touches. `words` say what they are, if not files and folders. */
  | { kind: 'folders'; words?: [what: string, where: string]; task: string; changed: string[]; layouts: { label: string; note: string; paths: string[] }[] }
  /** The life of one component: `mount`, `update` and `unmount`. At one `page` step of each, the page changes. */
  | { kind: 'life'; moments: [Moment, Moment, Moment] }
type Moment = { label: string; note: string; steps: { what: string; hooks?: string; classes?: string; page?: true }[] }

export function Picture({ visual }: { visual: Visual }) {
  const id = useId()
  return (
    <LayoutGroup id={id}>
      <figure className="sheet p-4 text-sm">
        {visual.kind === 'steps' && <Steps {...visual} />}
        {visual.kind === 'tree' && <Tree {...visual} />}
        {visual.kind === 'timeline' && <Timeline {...visual} />}
        {visual.kind === 'folders' && <Folders {...visual} />}
        {visual.kind === 'life' && <Life {...visual} />}
      </figure>
    </LayoutGroup>
  )
}

type Of<K extends Visual['kind']> = Extract<Visual, { kind: K }>
const spring = { type: 'spring' as const, stiffness: 260, damping: 28 }

const Note = ({ text }: { text: string }) => (
  <motion.figcaption key={text} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 min-h-12 leading-relaxed" aria-live="polite">
    <Rich text={text} />
  </motion.figcaption>
)

function Choice({ labels, active, onPick }: { labels: string[]; active?: number; onPick: (index: number) => void }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Choose what to watch">
      {labels.map((label, i) => (
        <button key={label} aria-pressed={i === active} onClick={() => onPick(i)} className={`relative rounded-full px-3 py-1.5 ${i === active ? 'text-pen' : 'bg-raised text-muted hover:text-ink'}`}>
          {i === active && <motion.span layoutId="choice" className="absolute inset-0 rounded-full bg-note" transition={spring} />}
          <span className="relative font-semibold">{label}</span>
        </button>
      ))}
    </div>
  )
}

function Steps({ lanes, frames }: Of<'steps'>) {
  const [at, setAt] = useState(0)
  const frame = frames[at]!
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
        {lanes.map((lane, i) => (
          <div key={lane} className="min-h-28 rounded-xl border-[1.5px] border-dashed border-faint/60 p-3">
            <h3 className="mb-2 text-xs font-semibold text-muted">{lane}</h3>
            <ul className="space-y-1.5">
              {frame.at[i]!.map((item) => {
                const tone = item.startsWith('!') ? 'bg-fail text-canvas' : item.startsWith('+') ? 'bg-pass text-canvas' : 'bg-note text-pen'
                const text = item.replace(/^[!+]/, '')
                return (
                  <motion.li key={text} layoutId={text} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium wrap-anywhere ${tone}`}>
                    {text}
                  </motion.li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <Note text={frame.note} />
      <div className="mt-3 flex items-center gap-2 border-t-[1.5px] border-line pt-3">
        <span className="mr-auto text-xs text-faint">Step {at + 1} of {frames.length}</span>
        <button className="btn px-2.5 py-1 text-xs" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn px-2.5 py-1 text-xs" onClick={() => setAt((at + 1) % frames.length)}>{at === frames.length - 1 ? 'Start again' : 'Next step'}</button>
      </div>
    </>
  )
}

function Tree({ nodes, events }: Of<'tree'>) {
  const [run, setRun] = useState<{ event: number; id: number }>()
  const event = run && events[run.event]

  function branch(parent: string | undefined, depth: number) {
    return (
      <ul className={depth ? 'ml-3 border-l-[1.5px] border-line pl-4' : ''}>
        {nodes.filter(([, p]) => p === parent).map(([name]) => {
          const renders = event?.renders.includes(name)
          return (
            <li key={name}>
              <motion.div
                // A new run remounts the row, so the flash plays again.
                key={run?.id}
                initial={renders ? { backgroundColor: 'color-mix(in oklab, var(--color-note) 0%, transparent)' } : false}
                animate={{ backgroundColor: `color-mix(in oklab, var(--color-note) ${renders ? 100 : 0}%, transparent)` }}
                transition={{ delay: depth * 0.18, duration: 0.25 }}
                className="my-1 flex items-center gap-3 rounded-md px-2 py-1 font-mono text-xs"
              >
                <span className={renders ? 'font-medium text-pen' : 'text-muted'}>{`<${name}>`}</span>
                {event?.state === name && <span className="rounded bg-pen px-1.5 py-0.5 font-sans font-semibold text-white">state changed here</span>}
                <span className={`ml-auto font-sans ${renders ? 'font-semibold text-pen' : 'text-faint'}`}>{event && (renders ? 'renders' : 'skipped')}</span>
              </motion.div>
              {branch(name, depth + 1)}
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <Choice labels={events.map((e) => e.label)} active={run?.event} onPick={(i) => setRun({ event: i, id: Date.now() })} />
      {branch(undefined, 0)}
      <Note text={event ? `${event.renders.length} of ${nodes.length} components render. ${event.note}` : 'Choose an event and watch which components render.'} />
    </>
  )
}

function Timeline({ unit, runs }: Of<'timeline'>) {
  const [active, setActive] = useState(0)
  const [replay, setReplay] = useState(0)
  const run = runs[active]!
  // One scale for every run, so that they can be compared.
  const end = Math.max(...runs.flatMap((r) => r.bars.map(([, , to]) => to)))
  const seconds = (time: number) => (time / end) * 3
  return (
    <>
      <Choice labels={runs.map((r) => r.label)} active={active} onPick={(i) => { setActive(i); setReplay(replay + 1) }} />
      <div className="relative space-y-1.5">
        {run.bars.map(([label, from, to, tone], i) => (
          <div key={`${replay}-${i}`} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3">
            <span className="truncate text-right text-xs text-muted" title={label}>{label}</span>
            <span className="relative h-6 rounded bg-raised">
              <motion.span
                className={`absolute inset-y-0 rounded ${tone === 'good' ? 'bg-pass' : tone === 'bad' ? 'bg-fail' : 'bg-note'}`}
                style={{ left: `${(from / end) * 100}%`, width: `${((to - from) / end) * 100}%`, originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: seconds(from), duration: seconds(to - from), ease: 'linear' }}
              />
              {run.mark && <span className="absolute inset-y-[-3px] border-l border-dashed border-ink/60" style={{ left: `${(run.mark[1] / end) * 100}%` }} />}
            </span>
          </div>
        ))}
        <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 text-xs text-faint">
          <span />
          <span className="relative flex h-5 justify-between">
            <span>0</span>
            {run.mark && <span className="absolute -translate-x-1/2 whitespace-nowrap text-ink" style={{ left: `${Math.min(80, Math.max(20, (run.mark[1] / end) * 100))}%` }}>{run.mark[0]}</span>}
            <span>{end} {unit}</span>
          </span>
        </div>
      </div>
      <Note text={run.note} />
      <button className="btn mt-2 px-2.5 py-1 text-xs" onClick={() => setReplay(replay + 1)}>Play again</button>
    </>
  )
}

const folderOf = (path: string) => path.slice(0, path.lastIndexOf('/'))
const fileOf = (path: string) => path.slice(path.lastIndexOf('/') + 1)

function Folders({ words: [what, where] = ['file', 'folder'], task, changed, layouts }: Of<'folders'>) {
  const [active, setActive] = useState(0)
  const { paths, note } = layouts[active]!
  const folders = [...new Set(paths.map(folderOf))]
  const touched = new Set(paths.filter((p) => changed.includes(fileOf(p))).map(folderOf)).size
  return (
    <>
      <Choice labels={layouts.map((l) => l.label)} active={active} onPick={setActive} />
      <p className="mb-3 text-muted">Task: <span className="text-ink">{task}</span></p>
      <div className="grid gap-2 sm:grid-cols-2">
        {folders.map((folder) => (
          <motion.div layout key={folder} transition={spring} className="rounded-xl border-[1.5px] border-dashed border-faint/60 p-3">
            <h3 className="mb-2 font-mono text-xs text-muted">{folder}{where === 'folder' && '/'}</h3>
            <ul className="space-y-1">
              {paths.filter((p) => folderOf(p) === folder).map(fileOf).map((file) => (
                <motion.li key={file} layoutId={file} transition={spring} className={`rounded px-2 py-0.5 font-mono text-xs ${changed.includes(file) ? 'bg-note font-medium text-pen' : 'bg-raised text-muted'}`}>
                  {file}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
      <Note text={`${changed.length} ${what}s to change, in ${touched} ${where}${touched === 1 ? '' : 's'}. ${note}`} />
    </>
  )
}

/** You decide what happens to the component. The calls light up one after the other, and the page changes in the middle. */
function Life({ moments }: Of<'life'>) {
  const [{ now, life, render }, setRun] = useState({ now: 2, life: 0, render: 0 })
  const [at, setAt] = useState(Infinity)
  const { steps, note } = moments[now]!
  const changed = at >= steps.findIndex((step) => step.page)
  const there = now === 0 ? changed : now === 1 || !changed

  useEffect(() => {
    if (at >= steps.length) return
    const timer = setTimeout(() => setAt(at + 1), 700)
    return () => clearTimeout(timer)
  }, [at, steps.length])

  function start(next: number) {
    setRun({ now: next, life: next ? life : life + 1, render: next === 1 ? render + 1 : next ? render : 1 })
    setAt(0)
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="What happens to the component" className="flex flex-wrap gap-2">
          {moments.map(({ label }, i) => <button key={label} className="btn" disabled={(now === 2) === (i > 0)} onClick={() => start(i)}>{label}</button>)}
        </div>
        <div aria-label="The page" className="grid h-20 flex-1 basis-48 place-items-center rounded-xl border-[1.5px] border-dashed border-faint/60">
          <AnimatePresence mode="popLayout">
            {there && life > 0
              ? <motion.p key={life} className="note px-4! py-2! text-center" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 30, rotate: 12 }} transition={spring}><span className="hand block text-xl leading-none">Life {life}</span>render {now === 1 && !changed ? render - 1 : render}</motion.p>
              : <motion.p key="empty" className="text-faint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>The page is empty.</motion.p>}
          </AnimatePresence>
        </div>
      </div>
      {life > 0 && (
        <table className="w-full table-fixed text-left text-xs">
          <thead><tr className="text-muted">{['React', 'With Hooks', 'In a class'].map((title) => <th key={title} scope="col" className="px-2 pb-1.5 font-semibold">{title}</th>)}</tr></thead>
          <tbody>
            {steps.map(({ what, hooks, classes }, i) => (
              <tr key={what} className={`border-t-[1.5px] border-line align-top transition-colors duration-300 ${i === at ? 'bg-note text-pen' : i < at ? '' : 'text-faint'}`}>
                <td className="px-2 py-2">{what}</td>
                {/* On a phone, long names break between their words. */}
                {[hooks, classes].map((call, j) => <td key={j} className="px-2 py-2 font-mono font-medium wrap-anywhere">{call?.split(/(?=[A-Z])/).map((part) => <Fragment key={part}><wbr />{part}</Fragment>)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Note text={life ? note : 'Mount the component, update it as often as you like, and then unmount it. Watch what runs, and when the page changes.'} />
    </>
  )
}
