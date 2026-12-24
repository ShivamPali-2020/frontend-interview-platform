import { motion } from 'motion/react'
import { Link } from 'react-router'
import type { Attempt, Revision } from './db'
import { progressOf } from './db'
import type { CaseBrief } from './missions'
import { hue, Scene } from './Scene'

export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 120, damping: 20 } },
}
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }

type Case = CaseBrief & { slug: string }

export function withProgress<T extends Case>(cases: T[], attempts: Attempt[], revisions: Revision[]) {
  return cases.map((c) => ({
    ...c,
    ...progressOf(
      attempts.filter((a) => a.missionId === c.slug),
      revisions.find((r) => r.missionId === c.slug),
    ),
  }))
}
type Row = ReturnType<typeof withProgress<Case>>[number]

export const nextCase = <T extends Row>(rows: T[]) =>
  rows.find((c) => c.due) ?? rows.find((c) => c.started && !c.unlocked) ?? rows.find((c) => !c.unlocked)

const status = (c: Row) =>
  c.due ? 'Due for revision' : c.solved ? 'Solved' : c.unlocked ? 'Revealed' : c.started ? 'In progress' : 'Unopened'

export function CaseGrid({ rows, base }: { rows: Row[]; base: string }) {
  return (['Refresher', 'Intermediate', 'Advanced'] as const)
    .map((level) => [level, rows.filter((c) => c.difficulty === level)] as const)
    .filter(([, cases]) => cases.length)
    .map(([level, cases]) => (
      <section key={level} className="mb-10">
        <h3 className="mb-4 text-sm font-medium text-muted">{level}</h3>
        <motion.ol variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => (
            <motion.li key={c.slug} variants={rise} whileHover={{ y: -6 }} style={hue(c.slug)}>
              <Link to={`${base}/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel transition-colors [contain-intrinsic-size:auto_290px] [content-visibility:auto] hover:border-accent/60">
                <div className="bg-accent/8 transition-colors group-hover:bg-accent/15">
                  <Scene slug={c.slug} className="mx-auto h-36" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="font-display text-xl leading-tight font-semibold">{c.title}</h4>
                  <p className="mt-2 mb-5 text-sm text-muted">{c.concepts.join(', ')}</p>
                  <p className="mt-auto flex justify-between text-sm">
                    <span className={c.solved && !c.due ? 'text-pass' : c.started ? 'text-accent' : 'text-muted'}>{status(c)}</span>
                    <span className="text-faint">{c.minutes} min</span>
                  </p>
                </div>
              </Link>
            </motion.li>
          ))}
        </motion.ol>
      </section>
    ))
}
