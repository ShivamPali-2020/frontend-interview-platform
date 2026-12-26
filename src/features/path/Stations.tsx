import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Note, Tick, tiltOf } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { skip } from '@/lib/db'
import { timeOf, type Path, type Step } from '@/lib/path'
import { kinds } from '@/lib/registry'

/** The way through a topic: stations on one thick line. In each of them, first what teaches, then what to do. */
export function Stations({ path: { stations, steps, next, at }, title }: { path: Path; title: string }) {
  const [done, skipped] = [steps.filter((step) => step.done).length, steps.filter((step) => step.skipped).length]
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {next && <Link to={next.path} className="btn-primary max-w-full px-6 py-3 text-base whitespace-normal!">{next.started || done ? 'Go on with' : 'Start with'} “{next.title}”</Link>}
        <p className="hand text-2xl text-accent">{next ? `${done} of ${steps.length} steps done` : `The end of the path. ${done} of ${steps.length} steps done`}{skipped > 0 && `, ${skipped} skipped`}</p>
      </div>
      <ol className="mt-20">
        {stations.map((station, i) => <Stop key={station.title} {...station} number={i + 1} here={i === at} next={next} />)}
      </ol>
      {/* Not every topic has a round of its own. Then this leads to all of them. */}
      <Note to={`/interview?${new URLSearchParams({ round: title })}`} colour="green" tilt={-1.2} className="mt-9 max-w-sm sm:ml-7.5">
        <span className="hand text-2xl leading-tight text-accent">At the end of the path</span>
        <span className="title mt-1 text-xl leading-tight">A mock interview, and somebody who asks why</span>
      </Note>
    </>
  )
}

type StopProps = Path['stations'][number] & { number: number; here: boolean; next?: Step }

function Stop({ title, steps, minutes, behind, number, here, next }: StopProps) {
  // Several can be open, so that nothing jumps away while you look around.
  const [open, setOpen] = useState(here)
  const lessons = steps.filter((step) => kinds[step.kind]!.teaches)
  const tasks = steps.filter((step) => !kinds[step.kind]!.teaches)
  const verbOf = (some: Step[]) => kinds[some.at(-1)!.kind]!.verb
  const toRight = number % 2 === 1
  return (
    <li className={`relative -mt-2.5 border-[10px] border-note first:mt-0 ${open ? 'pb-19' : 'pb-10'} ${toRight ? 'ml-7.5 rounded-r-[40px] border-l-0 pr-3.5 pl-2 sm:pr-9 sm:pl-6' : 'mr-7.5 rounded-l-[40px] border-r-0 pr-2 pl-4.5 sm:pr-8 sm:pl-11'}`}>
      <div className={`-mt-10 mb-5 flex items-center justify-between gap-3 ${toRight ? '-ml-4.5' : '-ml-2'} ${number === 1 ? 'sm:-ml-6' : 'sm:-ml-4.5'}`}>
        <h2 className="min-w-0">
          {/* While a station is closed, all of it opens it. */}
          <button aria-expanded={open} onClick={() => setOpen(!open)} className={`flex items-center gap-2.5 rounded-full bg-canvas pr-3.5 text-left hover:text-accent ${open ? '' : 'before:absolute before:inset-0'} ${number === 1 ? 'sm:pl-1.5' : ''}`}>
            <span aria-hidden className={`grid size-14.5 shrink-0 place-items-center rounded-full border-[1.5px] border-pen bg-note text-pen ${here ? 'outline-2 outline-offset-3 outline-you' : ''}`}>
              {behind ? <Tick className="size-9" /> : <span className="hand text-[2rem] leading-none">{number}</span>}
            </span>
            <span className="title text-xl leading-[1.12] sm:text-[1.6rem]"><span className="sr-only">Station {number}{behind && ', behind you'}: </span>{title}</span>
          </button>
        </h2>
        <span className="hand shrink-0 bg-canvas px-3 text-2xl leading-tight text-muted max-sm:hidden">{timeOf(minutes)}</span>
      </div>
      {open ? (
        <div className="rise flex flex-wrap gap-x-9 gap-y-7">
          {lessons.length > 0 && (
            <section className="min-w-0 flex-[3_1_min(29rem,100%)]">
              <Label>{verbOf(lessons)}{tasks.length > 0 && ' first'}</Label>
              <ul className="sheet divide-y-[1.5px] divide-line">{lessons.map((step) => <Line key={step.slug} step={step} next={step === next} />)}</ul>
            </section>
          )}
          {tasks.length > 0 && (
            <section className={`min-w-0 ${tasks.length > 1 ? 'flex-[3_1_min(26.5rem,100%)]' : 'flex-[2_1_min(16rem,100%)]'}`}>
              <Label>{lessons.length > 0 ? `Then ${verbOf(tasks).toLowerCase()}` : verbOf(tasks)}</Label>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,12.5rem),1fr))] gap-x-6 gap-y-4">
                {tasks.map((step) => (
                  <li key={step.slug} className="relative flex flex-col">
                    {step === next && <Here className="-inset-x-2.5 -top-2.5 bottom-7" />}
                    <div className="grid flex-1"><CardNote row={step} /></div>
                    <Skip step={step} className="mt-1.5 self-end" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4.5 gap-y-2">
          <span aria-hidden className="flex flex-wrap items-center gap-1.25">
            {[...lessons, ...tasks].map((step) => <i key={step.slug} style={lessons.includes(step) ? undefined : { rotate: `${tiltOf(step.slug) * 3}deg` }} className={`h-4.5 border-[1.5px] ${lessons.includes(step) ? `w-6.5 rounded border-edge ${step.done ? 'bg-ink' : 'bg-panel'}` : `w-4.5 rounded-xs rounded-br-md ${step.done ? 'border-ink bg-ink' : 'border-note bg-note'}`} ${step.skipped ? 'opacity-35' : ''}`} />)}
          </span>
          <p className="min-w-0 flex-1 basis-72 text-pretty text-muted max-sm:hidden">{inWords(lessons, tasks)}</p>
          <p className="hand text-xl leading-none text-muted sm:hidden">{timeOf(minutes)}</p>
        </div>
      )}
    </li>
  )
}

/** `6 videos and 1 idea, then “You have 1 items”` */
function inWords(lessons: Step[], tasks: Step[]) {
  const listed = (words: string[]) => new Intl.ListFormat('en').format(words)
  const units = [...new Set(lessons.map(({ kind }) => kind))].map((kind) => {
    const count = lessons.filter((step) => step.kind === kind).length
    return `${count} ${kinds[kind]!.unit}${count > 1 ? 's' : ''}`
  })
  const names = tasks.slice(0, 2).map((step) => `“${step.title}”`)
  return [listed(units), listed(tasks.length > 2 ? [...names, `${tasks.length - 2} more`] : names)].filter(Boolean).join(', then ')
}

const Label = ({ children }: { children: React.ReactNode }) => <h3 className="hand mb-2 text-2xl leading-tight text-accent">{children}</h3>

/** The frame of the selection. It glides to the step that comes next. */
const Here = ({ className }: { className: string }) => <motion.span layoutId="here" aria-hidden className={`pointer-events-none absolute rounded-xl border-2 border-you ${className}`} transition={{ type: 'spring', stiffness: 320, damping: 32 }} />

function Line({ step, next }: { step: Step; next: boolean }) {
  const { path, title, kind, order, minutes, done, skipped } = step
  return (
    <li className="relative flex items-center gap-3 px-3.5 py-2.5 sm:px-4">
      {next && <Here className="inset-1" />}
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-edge">
        {done ? <Tick className="size-5 text-pass" /> : kind === 'videos' ? <svg viewBox="0 0 12 12" className="ml-0.5 size-3" fill="currentColor"><path d="M2 .8v10.4L10.8 6z" /></svg> : <span className="hand text-lg leading-none">{order}</span>}
      </span>
      <div className="min-w-0 flex-1 gap-x-4 sm:flex sm:items-center">
        <Link to={path} className={`block flex-1 leading-snug font-semibold hover:text-accent ${done || skipped ? 'text-muted' : ''}`}>{title}{done && <span className="sr-only"> (done)</span>}</Link>
        <span className="mt-0.5 flex shrink-0 items-center gap-4 sm:mt-0">
          <span className="hand text-xl leading-none text-muted">{minutes} min</span>
          <Skip step={step} className="sm:min-w-20" />
        </span>
      </div>
    </li>
  )
}

/** You go past what you know. It does not count as done. */
const Skip = ({ step: { slug, title, done, skipped }, className = '' }: { step: Step; className?: string }) =>
  done ? <span className={`text-right text-sm text-pass ${className}`}>Done</span>
    : <button className={`text-right text-sm text-muted underline underline-offset-3 hover:text-ink ${className}`} aria-label={skipped ? `Do not skip “${title}”` : `I know “${title}”. Skip it`} onClick={() => void skip(slug, !skipped)}>{skipped ? 'Undo' : 'I know this'}</button>
