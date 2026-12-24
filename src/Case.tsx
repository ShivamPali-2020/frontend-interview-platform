import { useLiveQuery } from 'dexie-react-hooks'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Ask } from './ai/Claude'
import { reviewQuestion } from './ai/prompts'
import {
  addAttempt, getAttempts, getDraft, getRevisions, isStagePass, progressOf, rate, reveal, saveDraft, saveReview,
  type Attempt, type Rating,
} from './db'
import type { CaseBrief } from './missions'
import type { RunResult } from './runner/run'
import { Scene } from './Scene'

type Case = CaseBrief & { slug: string }

/** Draft, runs and progress of one case. Returns nothing until saved data has loaded. */
export function useCase(slug: string, starter: string) {
  const attempts = useLiveQuery(() => getAttempts(slug))
  const revisions = useLiveQuery(getRevisions)
  // `version` tells editors to reload when code is replaced from outside them.
  const [doc, setDoc] = useState<{ code: string; version: number }>()
  const code = useRef('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult & { runId: number }>()

  useEffect(() => {
    let active = true
    void getDraft(slug).then((draft) => {
      if (!active) return
      code.current = draft?.code ?? starter
      setDoc({ code: code.current, version: 0 })
    })
    return () => {
      active = false
    }
  }, [slug, starter])

  if (!attempts || !revisions || !doc) return
  const revision = revisions.find((r) => r.missionId === slug)
  const progress = progressOf(attempts, revision)

  function edit(next: string) {
    code.current = next
    void saveDraft(slug, next)
  }

  function replace(next: string) {
    if (!confirm('Replace the code in the editor? Earlier runs stay in Review.')) return
    edit(next)
    setResult(undefined)
    setDoc((d) => ({ code: next, version: d!.version + 1 }))
  }

  async function submit(run: (code: string, stage: 1 | 2) => Promise<RunResult>) {
    if (running) return
    setRunning(true)
    const submitted = code.current
    const stage = progress.twistOpen ? 2 : 1
    const outcome = await run(submitted, stage)
    setResult({ ...outcome, runId: Date.now() })
    setRunning(false)
    await addAttempt({
      missionId: slug,
      code: submitted,
      stage,
      passed: outcome.checks.filter((c) => c.pass).length,
      // A crash or stall never counts as a pass, even if every check so far succeeded.
      total: outcome.checks.length + (outcome.error ? 1 : 0),
    })
  }

  return { attempts, revision, progress, doc, running, result, edit, replace, submit }
}
type CaseState = NonNullable<ReturnType<typeof useCase>>

const TABS = ['Solve', 'Review', 'Explanation'] as const

type BriefProps = {
  item: Case
  state: CaseState
  /** What the solution must look like from the outside. */
  contract: ReactNode
  reference: ReactNode
  review: Review
}

/** The left side of every workspace: Solve, Review and Explanation. */
export function BriefPanel({ item, state, contract, reference, review }: BriefProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Solve')
  const { progress, attempts, revision } = state
  return (
    <section className="flex min-h-0 flex-col border-line lg:border-r">
      <div role="tablist" className="flex shrink-0 gap-5 border-b border-line px-5 text-sm">
        {TABS.map((name) => (
          <button
            key={name}
            role="tab"
            aria-selected={tab === name}
            onClick={() => setTab(name)}
            className={`relative py-3 ${tab === name ? 'text-ink' : 'text-muted hover:text-ink'}`}
          >
            {name}
            {tab === name && <motion.span layoutId="tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" />}
          </button>
        ))}
      </div>
      <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="min-h-0 flex-1 px-5 py-6 lg:overflow-auto">
        {tab === 'Solve' && <SolvePanel item={item} contract={contract} twistOpen={progress.twistOpen} due={progress.due} />}
        {tab === 'Review' && <ReviewPanel item={item} attempts={attempts} review={review} onLoad={state.replace} />}
        {tab === 'Explanation' &&
          (progress.unlocked ? (
            <ExplanationPanel item={item} reference={reference} nextReview={progress.due ? undefined : revision?.dueAt} />
          ) : (
            <div className="space-y-4 text-muted">
              <p>This opens when every check passes, including the twist.</p>
              <button
                className="btn"
                onClick={() => confirm('Reveal the solution? This mission will come back for revision tomorrow.') && reveal(item.slug)}
              >
                Give up and reveal
              </button>
            </div>
          ))}
      </motion.div>
    </section>
  )
}

export function Results({ result, running, solved }: { result?: RunResult & { runId: number }; running: boolean; solved: boolean }) {
  const passed = result?.checks.filter((c) => c.pass).length ?? 0
  const allPassed = !!result && !result.error && passed === result.checks.length
  return (
    <div className="relative min-h-40 overflow-auto border-t border-line bg-panel px-4 py-3 text-sm" aria-live="polite" aria-busy={running}>
      {running && <span className="absolute inset-x-0 top-0 h-0.5 overflow-hidden"><span className="sweep block h-full animate-[sweep_1s_ease-in-out_infinite] bg-accent" /></span>}
      {allPassed && !running && <Burst key={result.runId} />}
      {!result && <p className="text-muted">Run the checks to see how your code behaves. Your code saves as you type.</p>}
      {result && (
        <>
          <p className="mb-2 font-medium">
            {result.checks.length ? `${passed} of ${result.checks.length} checks passed. ` : 'The checks could not run.'}
            {allPassed && (solved ? 'Explanation is open.' : 'The twist is waiting in Solve.')}
          </p>
          {result.error && <pre className="mb-2 font-mono whitespace-pre-wrap text-fail">{result.error}</pre>}
          <ul className="space-y-1.5">
            {result.checks.map((c, i) => (
              <motion.li
                // A new run remounts the list, so the results animate again.
                key={`${result.runId}-${i}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 26 }}
                className="grid grid-cols-[2.5rem_1fr]"
              >
                <span className={c.pass ? 'text-pass' : 'text-fail'}>{c.pass ? 'Pass' : 'Fail'}</span>
                <span>
                  {c.hidden ? `Hidden check ${c.pass ? 'passed' : 'failed'}` : c.name}
                  {!c.hidden && c.error && <span className="mt-0.5 block font-mono text-xs text-muted">{c.error}</span>}
                </span>
              </motion.li>
            ))}
          </ul>
          {result.logs.length > 0 && (
            <>
              <h3 className="mt-4 mb-1 text-muted">Console</h3>
              <pre className="font-mono text-xs whitespace-pre-wrap">{result.logs.join('\n')}</pre>
            </>
          )}
        </>
      )}
    </div>
  )
}

function Burst() {
  const calm = useReducedMotion()
  if (calm) return null
  return (
    <span aria-hidden className="pointer-events-none fixed right-[29vw] bottom-[30vh] z-10">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2
        const reach = 90 + ((i * 53) % 130)
        return (
          <motion.span
            key={i}
            className={`absolute block rounded-xs ${i % 3 ? 'bg-accent' : 'bg-ink'}`}
            style={{ width: 5 + (i % 3) * 3, height: 5 + (i % 2) * 6 }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach + 60, opacity: 0, rotate: 260 }}
            transition={{ duration: 1.3, ease: [0.15, 0.7, 0.3, 1] }}
          />
        )
      })}
    </span>
  )
}

function SolvePanel({ item: m, twistOpen, due, contract }: { item: Case; twistOpen: boolean; due: boolean; contract: ReactNode }) {
  return (
    <article className="max-w-prose space-y-7 leading-relaxed">
      <header>
        <div className="mb-5 rounded-2xl bg-accent/10"><Scene slug={m.slug} className="mx-auto h-32" /></div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-balance">{m.title}</h1>
        <p className="mt-2 text-sm text-muted">{m.difficulty}, about {m.minutes} minutes</p>
        {due && <p className="mt-2 text-sm text-accent">Revision: press Reset and solve it again from memory.</p>}
      </header>
      {twistOpen && (
        <motion.section
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 16, delay: 0.2 }}
          className="rounded-2xl border border-accent/50 bg-accent/10 p-5"
        >
          <h2 className="mb-2 font-display text-xl font-semibold text-accent">The twist</h2>
          <p className="mb-3"><Rich text={m.twist.story} /></p>
          <List items={m.twist.requirements} />
        </motion.section>
      )}
      <div className="space-y-3">{m.story.map((p) => <p key={p}><Rich text={p} /></p>)}</div>
      <Section title="What is going wrong"><p><Rich text={m.problem} /></p></Section>
      <Section title="Requirements"><List items={m.requirements} /></Section>
      {contract}
      <Section title="Constraints"><List items={m.constraints} /></Section>
      <Section title="Think about"><List items={m.edgeCases} /></Section>
    </article>
  )
}

type Review = { subject: string; criteria: string; show: (code: string) => string }

function reviewPrompt(m: Case, a: Attempt, { subject, criteria, show }: Review) {
  const requirements = [...m.requirements, ...(a.stage === 2 ? m.twist.requirements : [])]
  return `Review my ${subject} as a Senior Frontend interviewer.

Judge ${criteria}. Explain WHY each point matters, most important first. Do not rewrite my code or show a full solution. Finish with two follow-up questions an interviewer would ask me.

Mission: ${m.title}
Problem: ${m.problem}
Requirements:
${requirements.map((r) => `- ${r}`).join('\n')}

Checks passed: ${a.passed} of ${a.total}

${show(a.code)}`
}

function ReviewPanel({ item, attempts, review, onLoad }: { item: Case; attempts: Attempt[]; review: Review; onLoad: (code: string) => void }) {
  const [copied, setCopied] = useState<number>()
  if (!attempts.length) return <p className="text-muted">Run the checks once, then you can ask for a review here.</p>

  return (
    <div className="space-y-4">
      <p className="max-w-prose text-muted">Claude explains what could be better in a run, and why. The changes are up to you. Without a key, copy the prompt and paste it into any assistant.</p>
      <ul className="border-t border-line text-sm">
        {attempts.toReversed().map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 border-b border-line py-3">
            <span className="mr-auto">
              <span className={isStagePass(a) ? 'text-pass' : 'text-fail'}>{a.passed} of {a.total} passed</span>
              <span className="block text-faint">{new Date(a.at).toLocaleString()}{a.stage === 2 && ', with twist'}</span>
            </span>
            <button className="btn" onClick={() => onLoad(a.code)}>Load code</button>
            <button
              className="btn"
              onClick={async () => {
                await navigator.clipboard.writeText(reviewPrompt(item, a, review))
                setCopied(a.id)
              }}
            >
              {copied === a.id ? 'Copied' : 'Copy prompt'}
            </button>
            <Ask label="Review" question={() => reviewQuestion(reviewPrompt(item, a, review))} saved={a.review} onDone={(text) => void saveReview(a.id, text)} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function ExplanationPanel({ item: m, reference, nextReview }: { item: Case; reference: ReactNode; nextReview?: number }) {
  return (
    <article className="space-y-7 leading-relaxed">
      <div className="max-w-prose space-y-3">{m.discovery.map((p) => <p key={p}><Rich text={p} /></p>)}</div>
      <Section title="Reference solution">{reference}</Section>
      <Section title="Trade-offs and alternatives"><List items={m.tradeoffs} /></Section>
      <Section title="In production"><List items={m.production} /></Section>
      <Section title="Answer these out loud"><List items={m.interview} /></Section>
      <Section title="How well could you explain this in an interview?">
        {nextReview ? (
          <p className="text-muted">Next review: {new Date(nextReview).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
        ) : (
          <div className="flex gap-2">
            {(['shaky', 'okay', 'solid'] satisfies Rating[]).map((rating) => (
              <button key={rating} className="btn capitalize" onClick={() => rate(m.slug, rating)}>{rating}</button>
            ))}
          </div>
        )}
      </Section>
    </article>
  )
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-2 font-medium">{title}</h2>
    {children}
  </section>
)

export const List = ({ items }: { items: string[] }) => (
  <ul className="max-w-prose list-disc space-y-1.5 pl-5 marker:text-faint">
    {items.map((item) => <li key={item}><Rich text={item} /></li>)}
  </ul>
)

export const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-lg border border-line bg-panel p-4 font-mono text-[13px] leading-relaxed">{children}</pre>
)

/** Renders `code` and **bold** spans. Bold text may contain code. */
export const Rich = ({ text }: { text: string }): ReactNode =>
  text.split(/(\*\*.+?\*\*|`[^`]+`)/).map((part, i) => {
    if (i % 2 === 0) return part
    return part.startsWith('`')
      ? <code key={i} className="rounded bg-raised px-1 py-0.5 font-mono text-[0.88em]">{part.slice(1, -1)}</code>
      : <strong key={i} className="font-semibold"><Rich text={part.slice(2, -2)} /></strong>
  })
