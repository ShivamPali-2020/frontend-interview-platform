import { useLiveQuery } from 'dexie-react-hooks'
import { motion, useScroll } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { List, Rich, Section } from '../Case'
import { getAnswers, getLessons, saveLesson, type LessonProgress } from '../db'
import { CodeBlock } from '../Editor'
import { lessons, loadLab, parts, type Lab, type Lesson } from '../learn'
import css from '../learn/demo.css?raw'
import { docTitle } from '../learn/docs'
import { DocsFrame } from '../learn/DocsFrame'
import { QuestionCard } from '../learn/Question'
import type { Block, Example } from '../learn/teaching'
import { Picture, type Visual } from '../learn/visuals'
import { missions } from '../missions'
import { assignments, type Files } from '../react-lab'
import { FileEditor } from '../react-lab/FileEditor'
import { useSandbox } from '../react-lab/useSandbox'
import type { RunResult } from '../runner/run'
import { hue } from '../Scene'

export default function LessonPage() {
  const { slug } = useParams()
  const lesson = lessons.find((l) => l.slug === slug)
  const [lab, setLab] = useState<{ slug: string } & Lab>()
  useEffect(() => {
    if (!slug || !lesson) return
    let active = true
    void loadLab(slug).then((loaded) => active && setLab({ slug, ...loaded }))
    return () => {
      active = false
    }
  }, [slug, lesson])
  if (!lesson) return <p className="p-6 text-muted">That chapter does not exist.</p>
  if (!lab || lab.slug !== slug) return null
  return <Chapter key={lesson.slug} lesson={lesson} lab={lab} />
}

const TABS = ['Learn', 'Practise', 'Interview'] as const
type Tab = (typeof TABS)[number]

type BlocksProps = { items: Block[]; visual?: Visual; open?: Example; onRun?: (example: Example) => void }

function Blocks({ items, visual, open, onRun }: BlocksProps) {
  return (
    <div className="space-y-4">
      {items.map((block, i) => {
        if (typeof block === 'string') return <p key={i} className="max-w-prose"><Rich text={block} /></p>
        if ('picture' in block) return visual && <Picture key={i} visual={visual} />
        if ('table' in block) return <Table key={i} rows={block.table} />
        if ('list' in block) return <Points key={i} items={block.list} ordered={block.ordered} />
        const runs = 'run' in block
        return (
          <div key={i} className={`max-w-prose overflow-hidden rounded-xl border bg-panel transition-colors ${block === open ? 'border-accent' : 'border-line'}`}>
            <CodeBlock code={runs ? block.run : block.code} />
            {runs && (
              <a href="#side" onClick={(e) => { if (innerWidth >= 1024) e.preventDefault(); onRun?.(block) }} className="flex justify-between gap-4 border-t border-line px-4 py-2 text-sm text-accent hover:bg-accent/10">
                {block === open ? 'Open in the lab. Change it and watch' : 'Run this example'}
                <span className="text-faint">{block.file === 'index.js' ? 'Plain JavaScript' : 'React'}</span>
              </a>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Table({ rows: [head = [], ...rows] }: { rows: string[][] }) {
  return (
    <div className="max-w-prose overflow-x-auto rounded-xl border border-line text-sm">
      <table className="w-full text-left">
        <thead className="bg-raised text-muted"><tr>{head.map((cell, i) => <th key={i} scope="col" className="px-4 py-2 font-medium">{cell}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line align-top">{row.map((cell, j) => <td key={j} className={`px-4 py-2.5 ${j ? '' : 'text-muted'}`}><Rich text={cell} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A list. If every item starts with a bold term, the terms become labels. */
function Points({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const pairs = items.map((item) => /^\*\*(.+?)[:.]?\*\*[:.]?\s+(.+)$/.exec(item))
  if (pairs.every((pair) => pair !== null)) {
    const narrow = pairs.every(([, term]) => term!.length < 27)
    return (
      <dl className="max-w-prose divide-y divide-line border-y border-line">
        {pairs.map(([item, term, text]) => (
          <div key={item} className={`py-3 ${narrow ? 'grid gap-x-5 sm:grid-cols-[11rem_minmax(0,1fr)]' : ''}`}>
            <dt className="font-medium"><Rich text={term!} /></dt>
            <dd className="text-muted"><Rich text={text!.replace(/^[a-z]/, (letter) => letter.toUpperCase())} /></dd>
          </div>
        ))}
      </dl>
    )
  }
  if (!ordered) return <List items={items} />
  return (
    <ol className="max-w-prose list-decimal space-y-2 pl-5 marker:text-accent">
      {items.map((item) => <li key={item} className="pl-1"><Rich text={item} /></li>)}
    </ol>
  )
}

const Heading = ({ children }: { children: ReactNode }) => <h2 className="mb-4 font-display text-2xl font-semibold tracking-tight">{children}</h2>

const Appear = ({ children }: { children: ReactNode }) => (
  <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 22 }} className="space-y-12">
    {children}
  </motion.div>
)

function Chapter({ lesson, lab }: { lesson: Lesson; lab: Lab }) {
  const progress = useLiveQuery(async () => (await getLessons()).find((l) => l.slug === lesson.slug) ?? { slug: lesson.slug }, [lesson.slug])
  const answers = useLiveQuery(getAnswers)
  const [tab, setTab] = useState<Tab>('Learn')
  const examples = lesson.steps.flatMap((step) => step.blocks.flatMap((b) => (typeof b === 'object' && 'run' in b ? b : [])))
  const [example, setExample] = useState(examples[0])
  const [version, setVersion] = useState<'before' | 'after'>('before')
  const [doc, setDoc] = useState<string>()
  if (!progress || !answers) return null

  const save = (changes: Parameters<typeof saveLesson>[1]) => void saveLesson(lesson.slug, changes)
  const next = lessons.find((l) => l.order === lesson.order + 1)
  const teaching = tab === 'Learn' && example !== undefined

  function run(next: Example) {
    setExample(next)
    setDoc(undefined)
  }

  return (
    <div style={hue(`part-${lesson.part}`)} className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-2">
      <div className="flex min-h-0 flex-col lg:border-r lg:border-line">
        <div role="tablist" className="flex shrink-0 gap-6 border-b border-line px-5 text-sm sm:px-10">
          {TABS.map((name) => (
            <button key={name} role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={`relative py-3 ${tab === name ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              {name}
              {tab === name && <motion.span layoutId="tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" />}
            </button>
          ))}
        </div>
        {/* A new key per tab starts each one at the top. */}
        <Page key={tab}>
          {tab === 'Learn' && (
            <Appear>
              <header>
                <p className="text-sm text-accent">Part {lesson.part}, {parts[lesson.part - 1]!.title}</p>
                <h1 className="mt-2 font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">{lesson.topic}</h1>
                <p className="mt-4 max-w-prose text-[1.06rem]"><Rich text={lesson.intro} /></p>
                <nav aria-label="In this lesson" className="mt-6 max-w-prose rounded-xl border border-line bg-panel px-5 py-4 text-sm">
                  <ol className="gap-x-8 sm:columns-2">
                    {lesson.steps.map((step, i) => (
                      <li key={step.title}>
                        <a href={`#step-${i + 1}`} className="grid grid-cols-[1.5rem_minmax(0,1fr)] py-1 text-muted hover:text-accent">
                          <span className="text-faint tabular-nums">{i + 1}</span><span><Rich text={step.title} /></span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </header>
              {lesson.steps.map((step, i) => (
                <section key={step.title} id={`step-${i + 1}`} className="scroll-mt-6">
                  <Heading><Rich text={step.title} /></Heading>
                  <Blocks items={step.blocks} visual={lesson.visual} open={example} onRun={run} />
                </section>
              ))}
              <section className="grid max-w-prose gap-6 sm:grid-cols-2">
                <Section title="Do this"><List items={lesson.practices.do} /></Section>
                <Section title="Avoid this"><List items={lesson.practices.avoid} /></Section>
              </section>
              <section>
                <Heading>Read the official docs</Heading>
                <ul className="flex flex-wrap gap-2">
                  {lesson.docs.map((path) => (
                    <li key={path}><a href="#side" className="btn inline-block" onClick={(e) => { if (innerWidth >= 1024) e.preventDefault(); setDoc(path) }}>{docTitle(path)}</a></li>
                  ))}
                </ul>
              </section>
              <footer className="border-t border-line pt-6">
                <button className="btn-primary" onClick={() => { save({ learned: true }); setTab('Practise') }}>I get it. Give me a real problem</button>
              </footer>
            </Appear>
          )}
          {tab === 'Practise' && <Practice lesson={lesson} progress={progress} save={save} onFix={() => setVersion('after')} onDone={() => setTab('Interview')} />}
          {tab === 'Interview' && (
            <Appear>
              <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance">Now explain it</h1>
              <Section title="What a senior engineer weighs up"><List items={lesson.review} /></Section>
              <div className="space-y-4">
                {lesson.questions.map((q) => <QuestionCard key={q.q} question={q} saved={answers.find((a) => a.question === q.q)} />)}
              </div>
              <footer className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
                <button className="btn mr-auto" onClick={() => save({ doneAt: progress.doneAt ? undefined : Date.now() })}>
                  {progress.doneAt ? 'Finished. Mark as unfinished' : 'Mark as finished'}
                </button>
                {next && (
                  <Link to={`/learn/${next.slug}`} className="btn-primary" onClick={() => progress.doneAt || save({ doneAt: Date.now() })}>
                    Next: {next.topic}
                  </Link>
                )}
              </footer>
            </Appear>
          )}
        </Page>
      </div>
      <div id="side" className="flex min-h-0 flex-col max-lg:border-t max-lg:border-line">
        <div className="flex shrink-0 gap-5 overflow-x-auto border-b border-line px-4 text-sm" role="group" aria-label="Lab or documentation">
          {[undefined, ...lesson.docs].map((path) => (
            <button key={path ?? 'lab'} aria-pressed={path === doc} onClick={() => setDoc(path)} className={`relative py-3 whitespace-nowrap ${path === doc ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              {path ? docTitle(path) : 'Lab'}
              {path === doc && <motion.span layoutId="side" className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" />}
            </button>
          ))}
        </div>
        {/* The lab stays alive behind the docs, so experiments are not lost. */}
        <div className={doc ? 'hidden' : 'contents'}>
          {teaching
            ? <LabPanel key={example.run} files={{ [example.file]: example.run }} />
            : <LabPanel key={version} files={lab[version]} compare={version === 'after' ? lab.before : undefined} check={lab.check} version={version} onVersion={progress.fixOpen ? setVersion : undefined} />}
        </div>
        {doc && <DocsFrame path={doc} />}
      </div>
    </div>
  )
}

/** The scrolling page on the left. The line at its edge shows how far you have read. */
function Page({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ container: page })
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <motion.span aria-hidden style={{ scaleY: scrollYProgress }} className="absolute inset-y-0 left-0 z-10 w-0.5 origin-top bg-accent max-lg:hidden" />
      <article ref={page} role="tabpanel" className="space-y-12 px-5 py-10 leading-relaxed sm:px-10 lg:min-h-0 lg:flex-1 lg:overflow-auto">{children}</article>
    </div>
  )
}

type PracticeProps = {
  lesson: Lesson
  progress: LessonProgress
  save: (changes: Omit<LessonProgress, 'slug'>) => void
  onFix: () => void
  onDone: () => void
}

/** The story problem: see it break, guess, fix it yourself, compare. */
function Practice({ lesson, progress, save, onFix, onDone }: PracticeProps) {
  const [twistOpen, setTwistOpen] = useState(false)
  const { prediction } = progress
  const guessed = prediction !== undefined
  const related = [...missions.map((m) => ({ ...m, to: `/missions/${m.slug}` })), ...assignments.map((a) => ({ ...a, to: `/react/${a.slug}` }))]
    .filter((c) => lesson.practice.includes(c.slug))

  return (
    <Appear>
      <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance">{lesson.title}</h1>
      <Blocks items={lesson.story} />

      <section>
        <Heading>See it happen</Heading>
        <ol className="max-w-prose list-decimal space-y-1.5 pl-5 marker:text-accent">
          {lesson.observe.map((step) => <li key={step}><Rich text={step} /></li>)}
        </ol>
        <a href="#side" className="mt-3 inline-block text-accent underline lg:hidden">Open the lab</a>
      </section>

      <section>
        <Heading>What do you think?</Heading>
        <p className="mb-4 max-w-prose"><Rich text={lesson.predict.question} /></p>
        <div className="grid max-w-prose gap-2">
          {lesson.predict.options.map((option, i) => {
            const right = i === lesson.predict.answer
            return (
              <button
                key={option}
                disabled={guessed}
                onClick={() => save({ prediction: i })}
                className={`flex items-baseline justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors ${
                  guessed && right ? 'border-pass' : guessed && i === prediction ? 'border-fail' : guessed ? 'border-line text-muted' : 'border-line bg-panel hover:border-accent'
                }`}
              >
                <span><Rich text={option} /></span>
                {guessed && (right || i === prediction) && (
                  <span className={`shrink-0 text-sm ${right ? 'text-pass' : 'text-fail'}`}>{right ? (i === prediction ? 'You called it' : 'This one') : 'Your guess'}</span>
                )}
              </button>
            )
          })}
        </div>
        {guessed && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 max-w-prose"><Rich text={lesson.predict.why} /></motion.p>}
      </section>

      <section className="max-w-prose rounded-2xl border border-accent/50 bg-accent/10 p-5">
        <h2 className="mb-2 font-display text-xl font-semibold text-accent">Your turn</h2>
        <p><Rich text={lesson.challenge} /></p>
        {!progress.fixOpen && <button className="btn mt-4" onClick={() => { save({ fixOpen: true }); onFix() }}>Explain it and show the solution</button>}
      </section>

      {progress.fixOpen && (
        <Appear>
          <section>
            <Heading>Why it happened</Heading>
            <Blocks items={lesson.discovery} />
          </section>
          <section>
            <Heading>How the team solved it</Heading>
            <Blocks items={lesson.fix} />
          </section>
          {lesson.twist && (
            <section>
              <Heading>Then this happened</Heading>
              <p className="max-w-prose"><Rich text={lesson.twist.story} /></p>
              {twistOpen
                ? <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4"><Blocks items={lesson.twist.answer} /></motion.div>
                : <button className="btn mt-4" onClick={() => setTwistOpen(true)}>I have an answer, show yours</button>}
            </section>
          )}
          {related.length > 0 && (
            <section>
              <Heading>Practise it further</Heading>
              <ul className="space-y-2">
                {related.map((c) => (
                  <li key={c.slug}>
                    <Link to={c.to} style={hue(c.slug)} className="block rounded-xl border border-line bg-panel px-4 py-3 transition-colors hover:border-accent">
                      <span className="font-medium">{c.title}</span>
                      <span className="block text-sm text-muted">{c.setting}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </Appear>
      )}
      <footer className="border-t border-line pt-6"><button className="btn-primary" onClick={onDone}>Go to the interview questions</button></footer>
    </Appear>
  )
}

type LabProps = { files: Files; compare?: Files; check?: string; version?: 'before' | 'after'; onVersion?: (version: 'before' | 'after') => void }

/** Editable code with a live preview. Change `key` to load other code. Experiments are not saved. */
function LabPanel({ files: initial, compare, check: tests, version, onVersion }: LabProps) {
  const sandbox = useSandbox({ css, strict: false })
  const files = useRef<Files>(initial)
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [reset, setReset] = useState(0)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult>()

  useEffect(() => {
    files.current = initial
    sandbox.render(initial)
    return () => clearTimeout(typing.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset])

  function change(next: Files) {
    files.current = next
    clearTimeout(typing.current)
    typing.current = setTimeout(() => {
      setResult(undefined)
      sandbox.render(next)
    }, 500)
  }

  async function check() {
    if (running || (!tests && !files.current['tests.js'])) return
    clearTimeout(typing.current)
    setRunning(true)
    // In the testing chapter the tests are part of the code you edit.
    const { 'tests.js': own, ...code } = files.current
    setResult(await sandbox.check(code, own ?? tests!, 2))
    setRunning(false)
  }

  const logs = result?.logs ?? sandbox.logs
  return (
    <section aria-label="Lab" className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_26rem_24rem_auto] lg:grid-rows-[auto_minmax(0,11fr)_minmax(0,9fr)_auto]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-sm">
        <div className="mr-auto flex gap-1" role="group" aria-label="Version of the code">
          {onVersion
            ? (['before', 'after'] as const).map((name) => (
                <button key={name} aria-pressed={name === version} onClick={() => onVersion(name)} className={`rounded-full px-3 py-1.5 capitalize ${name === version ? 'bg-raised text-ink' : 'text-muted hover:text-ink'}`}>{name}</button>
              ))
            : <span className="py-1.5 text-muted">Edit anything. The app below follows.</span>}
        </div>
        <button className="btn" onClick={() => { setResult(undefined); setReset(reset + 1) }}>Reset</button>
        {(tests || initial['tests.js']) && <button className="btn-primary" disabled={running} onClick={check}>{running ? 'Checking…' : initial['tests.js'] ? 'Run the tests' : 'Check my fix'}</button>}
      </div>
      <div className="flex min-h-0 flex-col">
        <FileEditor key={reset} initial={initial} locked={[]} compare={compare} onChange={change} onRun={check} />
      </div>
      <div className="relative min-h-0 border-t border-line bg-white">
        <iframe {...sandbox.frame} key={sandbox.frame.key} title="Live preview" className="size-full" />
        {sandbox.error && !running && (
          <pre role="alert" className="absolute inset-x-0 bottom-0 max-h-full overflow-auto border-t border-line bg-panel p-4 font-mono text-xs whitespace-pre-wrap text-fail">{sandbox.error}</pre>
        )}
      </div>
      <div className="max-h-44 overflow-auto border-t border-line bg-panel px-4 py-3 text-sm" aria-live="polite">
        {result && (
          <ul className="mb-2 space-y-1">
            {result.checks.map((c) => (
              <li key={c.name} className="grid grid-cols-[2.5rem_1fr]">
                <span className={c.pass ? 'text-pass' : 'text-fail'}>{c.pass ? 'Pass' : 'Fail'}</span>
                <span>{c.name}{c.error && <span className="block font-mono text-xs text-muted">{c.error}</span>}</span>
              </li>
            ))}
            {result.error && <li className="font-mono text-xs text-fail">{result.error}</li>}
          </ul>
        )}
        <p className="font-mono text-xs text-faint">{logs.length ? 'console' : 'The console is empty.'}</p>
        {logs.slice(-60).map((line, i) => <p key={i} className="font-mono text-xs whitespace-pre-wrap">{line}</p>)}
      </div>
    </section>
  )
}
