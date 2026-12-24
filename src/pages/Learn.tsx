import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { rise, stagger } from '../Cards'
import { Rich } from '../Case'
import { getAnswers, getLessons } from '../db'
import { lessons, parts } from '../learn'
import { hue } from '../Scene'

export function Learn() {
  const progress = useLiveQuery(getLessons)
  const answers = useLiveQuery(getAnswers)
  if (!progress || !answers) return null
  const done = new Set(progress.filter((p) => p.doneAt).map((p) => p.slug))
  const started = new Set(progress.map((p) => p.slug))
  const next = lessons.find((l) => started.has(l.slug) && !done.has(l.slug)) ?? lessons.find((l) => !done.has(l.slug))
  const missed = answers.filter((a) => a.known === false).length
  const total = lessons.reduce((n, l) => n + l.questions.length, 0)

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <section className="grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" style={next && hue(`part-${next.part}`)}>
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.h1 variants={rise} className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
            {next ? next.topic : 'You know React from the first component to a whole company.'}
          </motion.h1>
          <motion.p variants={rise} className="mt-5 max-w-prose leading-relaxed text-muted">
            {next && <Rich text={next.intro} />}
          </motion.p>
          <motion.div variants={rise} className="mt-8 flex flex-wrap items-center gap-3">
            {next && <Link to={`/learn/${next.slug}`} className="btn-primary px-5 py-2.5 text-base">{started.has(next.slug) ? 'Continue' : 'Start'} chapter {next.order}</Link>}
            <Link to="/learn/questions" className="btn px-5 py-2.5 text-base">{missed ? `Revisit ${missed} missed ${missed === 1 ? 'question' : 'questions'}` : `Drill ${total} interview questions`}</Link>
          </motion.div>
        </motion.div>
        <GrowingTree done={done} current={next?.slug} />
      </section>

      {parts.map((part, i) => {
        const chapters = lessons.filter((l) => l.part === i + 1)
        return (
          <section key={part.title} style={hue(`part-${i + 1}`)} className="grid gap-x-12 gap-y-5 border-t border-line py-12 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <header className="lg:sticky lg:top-8 lg:self-start">
              <h2 className="font-display text-3xl leading-tight font-semibold tracking-tight text-accent">{part.title}</h2>
              <p className="mt-2 text-muted">{part.stage}</p>
              <p className="mt-3 text-sm text-faint">{chapters.filter((c) => done.has(c.slug)).length} of {chapters.length} finished</p>
            </header>
            <motion.ol variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
              {chapters.map((c) => (
                <motion.li key={c.slug} variants={rise} className="border-b border-line last:border-0">
                  <Link to={`/learn/${c.slug}`} className="group grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-4">
                    <span className={`font-display text-2xl font-semibold tabular-nums ${done.has(c.slug) ? 'text-accent' : 'text-faint'}`}>{c.order}</span>
                    <span>
                      <span className="font-display text-xl font-semibold transition-colors group-hover:text-accent">{c.topic}</span>
                      <span className="mt-0.5 block text-sm text-muted">Then practise: {c.title}</span>
                    </span>
                    <span className={`text-sm ${done.has(c.slug) ? 'text-pass' : started.has(c.slug) ? 'text-accent' : 'text-faint'}`}>
                      {done.has(c.slug) ? 'Finished' : started.has(c.slug) ? 'Reading' : `${c.minutes} min`}
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ol>
          </section>
        )
      })}
    </div>
  )
}

const WIDTH = 560
const ROW = 26
const longest = Math.max(...parts.map((_, p) => lessons.filter((l) => l.part === p + 1).length))
const HEIGHT = 148 + longest * ROW

/** The app as a component tree. Every node is a chapter and lights up when you finish it. */
function GrowingTree({ done, current }: { done: Set<string>; current?: string }) {
  const nodes = parts.flatMap((_, p) => {
    const chapters = lessons.filter((l) => l.part === p + 1)
    const x = 56 + p * ((WIDTH - 112) / (parts.length - 1))
    // Chapters hang below their part, two by two.
    return chapters.map((lesson, i) => ({ lesson, partX: x, x: x + (i % 2 ? 18 : -18), y: 148 + i * ROW }))
  })
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full max-lg:hidden" role="img" aria-label={`${done.size} of ${lessons.length} chapters finished`}>
      {parts.map((part, p) => {
        const x = 56 + p * ((WIDTH - 112) / (parts.length - 1))
        const bottom = Math.max(...nodes.filter((n) => n.lesson.part === p + 1).map((n) => n.y), 148)
        return (
          <g key={part.title} style={hue(`part-${p + 1}`)}>
            <motion.path d={`M${WIDTH / 2} 34 C${WIDTH / 2} 74 ${x} 56 ${x} 100 L${x} ${bottom}`} fill="none" className="stroke-line" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: p * 0.1 }} />
            <rect x={x - 17} y="90" width="34" height="22" rx="6" className="fill-canvas stroke-accent" strokeWidth="2" />
          </g>
        )
      })}
      <rect x={WIDTH / 2 - 34} y="12" width="68" height="28" rx="8" className="fill-ink" />
      <text x={WIDTH / 2} y="31" textAnchor="middle" className="fill-canvas font-mono text-[13px] font-medium">{'<App>'}</text>
      {nodes.map(({ lesson, partX, x, y }, i) => {
        const finished = done.has(lesson.slug)
        return (
          <Link key={lesson.slug} to={`/learn/${lesson.slug}`} style={hue(`part-${lesson.part}`)} aria-label={`Chapter ${lesson.order}: ${lesson.topic}`}>
            <title>{lesson.order}. {lesson.topic}</title>
            <path d={`M${partX} ${y} H${x}`} className="stroke-line" strokeWidth="2" />
            {lesson.slug === current && (
              <motion.circle cx={x} cy={y} r="9" className="fill-none stroke-accent" animate={{ r: [9, 17], opacity: [0.9, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} />
            )}
            <motion.circle cx={x} cy={y} r="9" strokeWidth="2" className={`stroke-accent transition-colors ${finished ? 'fill-accent' : 'fill-canvas hover:fill-accent/40'}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + i * 0.02, type: 'spring' }} />
          </Link>
        )
      })}
    </svg>
  )
}
