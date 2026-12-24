import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useState, type ChangeEvent } from 'react'
import { Link } from 'react-router'
import { episodes as course, thumbnail, videoUrl } from '../course'
import { exportData, getAttempts, getEpisodes, getRevisions, importData, progressOf, startOfDay, streak } from '../db'
import { EventLoop } from '../EventLoop'
import { scripts } from '../scripts'
import { missions } from '../missions'
import { hue, Scene } from '../Scene'

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 120, damping: 20 } },
}
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }

export function Home() {
  const attempts = useLiveQuery(() => getAttempts())
  const revisions = useLiveQuery(getRevisions)
  const watched = useLiveQuery(getEpisodes)
  if (!attempts || !revisions || !watched) return null

  const rows = missions.map((mission) => ({
    ...mission,
    ...progressOf(
      attempts.filter((a) => a.missionId === mission.slug),
      revisions.find((r) => r.missionId === mission.slug),
    ),
  }))
  const next = rows.find((m) => m.due) ?? rows.find((m) => m.started && !m.unlocked) ?? rows.find((m) => !m.unlocked)
  const nextVideo = course.find((v) => !watched.some((e) => e.done && e.url === videoUrl(v.id)))
  const status = (m: (typeof rows)[number]) =>
    m.due ? 'Due for revision' : m.solved ? 'Solved' : m.unlocked ? 'Revealed' : m.started ? 'In progress' : 'Unopened'

  return (
    <div className="relative isolate mx-auto max-w-6xl px-5 pb-16">
      {/* A wash of the next mission's colour. */}
      <div
        aria-hidden
        style={next && hue(next.slug)}
        className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 h-screen w-screen max-w-[100vw] -translate-x-1/2 bg-[radial-gradient(60%_70%_at_70%_35%,color-mix(in_oklab,var(--color-accent)_17%,transparent),transparent)]"
      />
      <section className="grid items-center gap-10 py-12 lg:min-h-[calc(100vh-9rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <motion.div variants={stagger} initial="hidden" animate="show" style={next && hue(next.slug)}>
          <motion.h1 variants={rise} className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
            {next ? next.setting : 'Every case is closed. Nothing is due today.'}
          </motion.h1>
          {next && (
            <motion.div variants={rise} className="mt-8">
              <Link to={`/missions/${next.slug}`} className="btn-primary inline-block px-5 py-2.5 text-base">
                {next.due ? 'Revise this case' : next.started ? 'Continue the case' : 'Take the case'}
              </Link>
            </motion.div>
          )}
          <motion.div variants={rise}>
            <Activity times={attempts.map((a) => a.at)} />
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, duration: 0.5 }}>
          <EventLoop script={scripts[0]!} loop />
        </motion.div>
      </section>

      <div className="mb-5 flex items-end justify-between">
        <h2 className="font-display text-2xl font-semibold tracking-tight">JavaScript missions</h2>
        <p className="text-sm text-muted">{rows.filter((m) => m.solved).length} of {rows.length} solved</p>
      </div>
      {(['Intermediate', 'Advanced'] as const).map((level) => (
        <section key={level} className="mb-10">
          <h3 className="mb-4 text-sm font-medium text-muted">{level}</h3>
          <motion.ol variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.filter((m) => m.difficulty === level).map((m) => (
              <motion.li key={m.slug} variants={rise} whileHover={{ y: -6 }} style={hue(m.slug)}>
                <Link to={`/missions/${m.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl [content-visibility:auto] [contain-intrinsic-size:auto_290px] border border-line bg-panel transition-colors hover:border-accent/60">
                  <div className="bg-accent/8 transition-colors group-hover:bg-accent/15">
                    <Scene slug={m.slug} className="mx-auto h-36" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h4 className="font-display text-xl leading-tight font-semibold">{m.title}</h4>
                    <p className="mt-2 mb-5 text-sm text-muted">{m.concepts.join(', ')}</p>
                    <p className="mt-auto flex justify-between text-sm">
                      <span className={m.solved && !m.due ? 'text-pass' : m.started ? 'text-accent' : 'text-muted'}>{status(m)}</span>
                      <span className="text-faint">{m.minutes} min</span>
                    </p>
                  </div>
                </Link>
              </motion.li>
            ))}
          </motion.ol>
        </section>
      ))}

      {nextVideo && (
        <motion.section variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-14">
          <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">Next in Namaste JavaScript</h2>
          <Link to={`/episodes?v=${nextVideo.id}`} className="group flex flex-col gap-5 overflow-hidden rounded-2xl border border-line bg-panel transition-colors hover:border-accent/60 sm:flex-row sm:items-center">
            <span className="overflow-hidden sm:w-72">
              <img src={thumbnail(nextVideo.id)} alt="" className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </span>
            <span className="px-5 pb-5 sm:p-0">
              <span className="block text-sm text-muted">{nextVideo.season}, episode {nextVideo.ep}, {nextVideo.length}</span>
              <span className="mt-1 block font-display text-xl font-semibold">{nextVideo.title}</span>
            </span>
          </Link>
        </motion.section>
      )}
      <Backup />
    </div>
  )
}

const DAYS = 21

function Activity({ times }: { times: number[] }) {
  const now = Date.now()
  const counts = Array.from({ length: DAYS }, (_, i) => {
    const day = startOfDay(now, i - DAYS + 1)
    return { day, runs: times.filter((t) => startOfDay(t) === day).length }
  })
  const days = streak(times)
  return (
    <div className="mt-10">
      <div className="flex h-10 items-end gap-1" aria-hidden>
        {counts.map(({ day, runs }, i) => (
          <motion.span
            key={day}
            title={`${new Date(day).toLocaleDateString()}: ${runs} runs`}
            className={`w-2.5 origin-bottom rounded-sm ${runs ? 'bg-accent' : 'bg-line'}`}
            style={{ height: `${Math.min(100, 15 + runs * 12)}%` }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.3 + i * 0.02 }}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">
        {times.length
          ? `${days}-day streak, ${times.length} ${times.length === 1 ? 'run' : 'runs'} recorded`
          : 'Your last three weeks appear here after your first run.'}
      </p>
    </div>
  )
}

function Backup() {
  const [message, setMessage] = useState('')

  async function download() {
    const url = URL.createObjectURL(new Blob([await exportData()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `casework-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    setMessage('Backup downloaded.')
  }

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file || !confirm('Replace all current progress with this backup?')) return void (input.value = '')
    try {
      await importData(await file.text())
      setMessage('Backup restored.')
    } catch (error) {
      setMessage(`Nothing changed. ${error instanceof Error ? error.message : error}`)
    }
    input.value = ''
  }

  return (
    <section className="mt-14 flex flex-wrap items-center gap-3 border-t border-line pt-6 text-sm">
      <p className="mr-auto text-muted">Progress lives only in this browser. Back it up weekly.</p>
      <button className="btn" onClick={download}>Export</button>
      <label className="btn cursor-pointer focus-within:border-accent">
        Import
        <input type="file" accept="application/json" className="sr-only" onChange={restore} />
      </label>
      <p role="status" className="w-full text-right text-muted">{message}</p>
    </section>
  )
}
