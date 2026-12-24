import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent } from 'react'
import { Link } from 'react-router'
import { exportData, getAttempts, getRevisions, importData, progressOf, streak } from '../db'
import { missions } from '../missions'

export function Home() {
  const attempts = useLiveQuery(() => getAttempts())
  const revisions = useLiveQuery(getRevisions)
  if (!attempts || !revisions) return null

  const rows = missions.map((mission) => ({
    ...mission,
    ...progressOf(
      attempts.filter((a) => a.missionId === mission.slug),
      revisions.find((r) => r.missionId === mission.slug),
    ),
  }))
  const next = rows.find((m) => m.due) ?? rows.find((m) => m.started && !m.unlocked) ?? rows.find((m) => !m.unlocked)
  const days = streak(attempts.map((a) => a.at))
  const status = (m: (typeof rows)[number]) =>
    m.due ? 'Due for revision' : m.solved ? 'Solved' : m.unlocked ? 'Revealed' : m.started ? 'In progress' : 'Unopened'

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <section className="mb-14">
        <h1 className="max-w-2xl text-4xl font-medium tracking-tight text-balance">
          {next ? next.setting : 'Every case is closed. Nothing is due today.'}
        </h1>
        {next && (
          <Link to={`/missions/${next.slug}`} className="btn-primary mt-6 inline-block">
            {next.due ? 'Revise' : next.started ? 'Continue' : 'Take the case'}: {next.title}
          </Link>
        )}
        <p className="mt-6 text-sm text-muted">
          {rows.filter((m) => m.solved).length} of {rows.length} solved, {attempts.length}{' '}
          {attempts.length === 1 ? 'run' : 'runs'} recorded, {days}-day streak
        </p>
      </section>

      <h2 className="mb-3 text-sm font-medium text-muted">JavaScript missions</h2>
      <ol className="border-t border-line">
        {rows.map((m) => (
          <li key={m.slug} className="border-b border-line">
            <Link to={`/missions/${m.slug}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 py-4 hover:bg-panel">
              <span className="pl-1 font-mono text-sm text-faint">{String(m.order).padStart(2, '0')}</span>
              <span>
                <span className="font-medium group-hover:text-accent">{m.title}</span>
                <span className="mt-1 block text-sm text-muted">{m.concepts.join(', ')}</span>
              </span>
              <span className="pr-2 text-right text-sm">
                <span className={m.due ? 'text-accent' : m.solved ? 'text-pass' : 'text-muted'}>{status(m)}</span>
                <span className="mt-1 block text-faint">{m.difficulty}, {m.minutes} min</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <Backup />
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
    <section className="mt-12 flex flex-wrap items-center gap-3 text-sm">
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
