import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { CaseGrid, nextCase, rise, stagger, withProgress } from '../Cards'
import { getAttempts, getRevisions } from '../db'
import { assignments } from '../react-lab'
import { hue, Scene } from '../Scene'

export function ReactLab() {
  const attempts = useLiveQuery(() => getAttempts())
  const revisions = useLiveQuery(getRevisions)
  if (!attempts || !revisions) return null
  const rows = withProgress(assignments, attempts, revisions)
  const next = nextCase(rows)

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <motion.section variants={stagger} initial="hidden" animate="show" style={next && hue(next.slug)} className="grid items-center gap-10 py-14 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <motion.h1 variants={rise} className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
            {next ? next.setting : 'Every assignment is done. Nothing is due today.'}
          </motion.h1>
          {next && (
            <motion.div variants={rise} className="mt-8">
              <Link to={`/react/${next.slug}`} className="btn-primary inline-block px-5 py-2.5 text-base">
                {next.due ? 'Revise this assignment' : next.started ? 'Continue building' : 'Start building'}
              </Link>
            </motion.div>
          )}
        </div>
        {next && (
          <motion.div variants={rise} className="rounded-3xl bg-accent/10 p-6 max-md:hidden">
            <Scene slug={next.slug} className="w-full" />
          </motion.div>
        )}
      </motion.section>
      <div className="mb-5 flex items-end justify-between">
        <h2 className="font-display text-2xl font-semibold tracking-tight">React assignments</h2>
        <p className="text-sm text-muted">{rows.filter((c) => c.solved).length} of {rows.length} solved</p>
      </div>
      <CaseGrid rows={rows} base="/react" />
    </div>
  )
}
