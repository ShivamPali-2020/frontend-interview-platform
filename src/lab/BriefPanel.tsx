import { motion } from 'motion/react'
import { Suspense, useState, ViewTransition, type ReactNode } from 'react'
import { Folder } from '@/design/Folder'
import { Scene } from '@/design/Scene'
import { List, Rich, Section } from '@/design/Text'
import { reviewQuestion } from '@/features/ai/prompts'
import { Ask } from '@/features/ai/ui'
import { Together } from '@/features/partners/Together'
import { GoOn } from '@/features/path/GoOn'
import { Wrong } from '@/features/support/SupportNote'
import { isStagePass, rate, reveal, saveReview, type Attempt, type Rating } from '@/lib/db'
import type { Card } from '@/lib/registry'
import type { CaseBrief, CaseState } from './useCase'

type Case = Card & CaseBrief

const TABS = ['Solve', 'Review', 'Explanation'] as const

type BriefProps = {
  item: Case
  /** Missing until saved data has loaded. */
  state?: CaseState
  /** Instead of the sentence about what is going wrong. */
  evidence?: ReactNode
  /** Something to write, once the solution is open. */
  report?: ReactNode
  /** What the solution must look like from the outside. */
  contract: ReactNode
  /** Rendered only when the solution is open. */
  reference: ReactNode
  review: Review
}

/** The left side of every workspace: Solve, Review and Explanation. */
export function BriefPanel({ item, state, evidence, report, contract, reference, review }: BriefProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Solve')
  const { due = false, twistOpen = false, unlocked = false } = state?.progress ?? {}
  return (
    <Folder label="The case" tabs={TABS} value={tab} onChange={setTab}>
      {/* A new key per tab starts each one at the top. */}
      <div key={tab} role="tabpanel" className="min-h-0 flex-1 overscroll-contain px-5 py-5 leading-relaxed lg:overflow-auto">
        {tab === 'Solve' && <SolvePanel item={item} evidence={evidence} contract={contract} twistOpen={twistOpen} due={due} />}
        {tab === 'Review' && state && <ReviewPanel item={item} attempts={state.attempts} review={review} onLoad={state.replace} />}
        {tab === 'Explanation' && (unlocked ? <ExplanationPanel item={item} report={report} reference={reference} show={review.show} nextReview={due ? undefined : state?.revision?.dueAt} /> : (
          <div className="space-y-4">
            <p className="text-muted">This opens when every check passes, including the twist.</p>
            <button className="btn" onClick={() => confirm('Reveal the solution? This will come back for revision tomorrow.') && reveal(item.slug)}>Give up and reveal</button>
          </div>
        ))}
      </div>
    </Folder>
  )
}

function SolvePanel({ item: m, twistOpen, due, evidence, contract }: { item: Case; twistOpen: boolean; due: boolean } & Pick<BriefProps, 'evidence' | 'contract'>) {
  return (
    <article className="max-w-prose space-y-7">
      <ViewTransition name={`note-${m.slug}`} default="none" share="auto">
        <header className="note">
          <Scene card={m} className="mx-auto h-28" />
          <h1 className="title mt-3 text-3xl leading-tight">{m.title}</h1>
          <p className="hand text-xl">{m.difficulty}, about {m.minutes} minutes</p>
        </header>
      </ViewTransition>
      {due && <p className="font-semibold text-accent">Revision: press Reset and solve it again from memory.</p>}
      {twistOpen && (
        <motion.section
          data-note="pink"
          className="note"
          initial={{ opacity: 0, y: -40, rotate: 5, scale: 1.1 }}
          animate={{ opacity: 1, y: 0, rotate: -1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 15, delay: 0.2 }}
        >
          <h2 className="hand mb-1 text-3xl">The twist</h2>
          <p className="mb-3"><Rich text={m.twist.story} /></p>
          <List items={m.twist.requirements} />
        </motion.section>
      )}
      <div className="space-y-3">{m.story.map((p) => <p key={p}><Rich text={p} /></p>)}</div>
      {evidence ?? <Section title="What is going wrong"><p><Rich text={m.problem} /></p></Section>}
      <Section title="Requirements"><List items={m.requirements} /></Section>
      {contract}
      <Section title="Constraints"><List items={m.constraints} /></Section>
      <Section title="Think about"><List items={m.edgeCases} /></Section>
      <Wrong />
    </article>
  )
}

export type Review = { subject: string; criteria: string; show: (code: string) => string }

function reviewPrompt(m: Case, a: Attempt, { subject, criteria, show }: Review) {
  const requirements = [...m.requirements, ...(a.stage === 2 ? m.twist.requirements : [])]
  return `Review my ${subject} as a Senior Frontend interviewer.

Judge ${criteria}. Explain WHY each point matters, most important first. Do not rewrite my code or show a full solution. Finish with two follow-up questions an interviewer would ask me.

Exercise: ${m.title}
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
      <p className="max-w-prose text-muted">The AI explains what could be better in a run, and why. The changes are up to you. Without a key, copy the prompt and paste it into any assistant.</p>
      <ul className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line text-sm">
        {attempts.toReversed().map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-2 py-3">
            <span className="mr-auto">
              <span className={`font-semibold ${isStagePass(a) ? 'text-pass' : 'text-fail'}`}>{a.passed} of {a.total} passed</span>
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

function ExplanationPanel({ item: m, report, reference, show, nextReview }: { item: Case; show: Review['show']; nextReview?: number } & Pick<BriefProps, 'report' | 'reference'>) {
  return (
    <article className="space-y-7">
      <div className="max-w-prose space-y-3">{m.discovery.map((p) => <p key={p}><Rich text={p} /></p>)}</div>
      {report && <Section title="Write the report">{report}</Section>}
      <Section title="Reference solution"><Suspense fallback={<p className="text-muted">Loading…</p>}>{reference}</Suspense></Section>
      <Together slug={m.slug} show={show} />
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
      {/* The app of a design is not its last step. */}
      {!m.stops && <GoOn slug={m.slug} />}
    </article>
  )
}
