import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Frame, Tally, Tick } from '@/design/board'
import { Account, DeleteAccount } from '@/features/account/Account'
import type { Provider } from '@/features/ai/config'
import { Services, Why } from '@/features/ai/Connect'
import { Partners } from '@/features/partners/Partners'
import { refresh, useAccount } from '@/lib/account'
import { exportData, getInterviews, importData, startOfDay, streak } from '@/lib/db'
import { kinds, tracks } from '@/lib/registry'
import { isFor, stackOf, useRoles } from '@/lib/roles'
import { counts } from '@/lib/sections'
import { timesOf } from '@/lib/summary'
import { useProgress, type Row } from '@/lib/useProgress'

/** Why a login did not work, by the names that the login library puts into the address. */
const REFUSED: Record<string, string> = {
  unable_to_create_user: 'New accounts are switched off at the moment. You can use the site without one.',
  account_not_linked: 'There is an account with this email address already, but the address was not confirmed. Sign in the way you did before, or with a code by email.',
  account_already_linked_to_different_user: 'This login opens another account here. Are both yours? Then delete this one at the end of the page, sign in the other way, and connect it there. What is in this browser stays, and you can add it.',
}

/** What you have done. Everything here comes from your own runs and chapters. */
export default function Profile() {
  const progress = useProgress()
  const roles = useRoles()
  const { hash, search } = useLocation()
  const error = new URLSearchParams(search).get('error')
  const ready = !!(progress && roles)
  // What your partners did since the page was loaded.
  useEffect(() => void refresh(), [])
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [ready, hash])
  if (!progress || !roles) return null
  const { attempts, lessons } = progress
  // What your roles need, and whatever you have done anyway.
  const rows = progress.rows.filter((row) => row.started || row.open || (stackOf(roles).includes(row.track) && isFor(row, roles)))
  const times = timesOf(attempts, lessons)
  const days = streak(times)
  const due = rows.filter((row) => row.due)
  const { weak, strong } = conceptsOf(rows, attempts)

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <h1 className="title text-6xl leading-none sm:text-8xl">Your board</h1>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        {days > 0 && <Tally count={days} />}
        <p className="hand text-2xl text-accent">{days ? `${days} ${days === 1 ? 'day' : 'days'} in a row` : 'The next run starts a new streak'}</p>
      </div>

      {error && <p role="alert" className="mt-6 max-w-2xl text-fail">{REFUSED[error] ?? 'The sign-in did not work. Please try it once more.'}</p>}
      <Account />

      <div className="mt-14 grid gap-x-8 gap-y-14 lg:grid-cols-2">
        <Frame name="Last 12 weeks"><Weeks times={times} /></Frame>
        <Frame name="How far you are">
          <ul className="space-y-5">
            {Object.entries(tracks).map(([slug, track]) => {
              const own = Object.entries(kinds).map(([kind, { title }]) => ({ title, rows: rows.filter((row) => row.track === slug && row.kind === kind && counts(row)) })).filter((k) => k.rows.length)
              return own.length > 0 && (
                <li key={slug} data-note={track.colour}>
                  <h3 className="title text-lg"><Link to={`/${slug}`} className="hover:text-accent">{track.title}</Link></h3>
                  {own.map(({ title, rows }) => <Meter key={title} label={title} done={rows.filter((row) => row.done).length} total={rows.length} />)}
                </li>
              )
            })}
          </ul>
        </Frame>
        <Frame name="To revise">
          {due.length ? (
            <ul className="space-y-2">{due.map((row) => <li key={row.slug}><Link to={row.path} className="font-semibold underline decoration-2 underline-offset-4 hover:text-accent">{row.title}</Link></li>)}</ul>
          ) : <p className="text-muted">Nothing is due. Rate a solved problem under “Explanation”, and it comes back here at the right time.</p>}
        </Frame>
        <Frame name="Topics">
          {strong.length || weak.length ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <Concepts title="You are strong at" names={strong} />
              <Concepts title="Worth another round" names={weak} />
            </div>
          ) : <p className="text-muted">After your first solved problems, you see here what you are good at.</p>}
        </Frame>
        <Partners rows={rows} />
        <Interviews />
        <YourAi />
      </div>
      <Backup />
      <DeleteAccount />
    </div>
  )
}

/** Solved after few runs counts for a topic. Revealed, or solved after many runs, counts against it. */
function conceptsOf(rows: Row[], attempts: { missionId: string }[]) {
  const scores = new Map<string, number>()
  for (const row of rows.filter((row) => row.difficulty && row.started)) {
    const runs = attempts.filter((a) => a.missionId === row.slug).length
    const score = !row.done ? (row.open ? -2 : runs > 5 ? -1 : 0) : runs <= 4 ? 2 : runs > 9 ? -1 : 1
    for (const concept of row.concepts ?? []) scores.set(concept, (scores.get(concept) ?? 0) + score)
  }
  const sorted = [...scores].toSorted(([, a], [, b]) => b - a)
  return { strong: sorted.filter(([, score]) => score > 0).slice(0, 6).map(([name]) => name), weak: sorted.filter(([, score]) => score < 0).toReversed().slice(0, 6).map(([name]) => name) }
}

const Concepts = ({ title, names }: { title: string; names: string[] }) => names.length > 0 && (
  <div>
    <h3 className="font-bold">{title}</h3>
    <ul className="mt-2 space-y-1">{names.map((name) => <li key={name}>{name}</li>)}</ul>
  </div>
)

const Meter = ({ label, done, total }: { label: string; done: number; total: number }) => (
  <div className="mt-2 grid grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm">
    <span className="text-muted">{label}</span>
    <span className="h-3.5 overflow-hidden rounded-full border-[1.5px] border-edge" role="progressbar" aria-label={label} aria-valuenow={done} aria-valuemax={total}>
      <span className="block h-full origin-left bg-note transition-transform duration-700" style={{ transform: `scaleX(${done / total})` }} />
    </span>
    <span className="flex items-center gap-1 font-semibold tabular-nums">{done} of {total}{done === total && <Tick className="size-4 text-pass" />}</span>
  </div>
)

function Interviews() {
  const done = useLiveQuery(getInterviews)?.filter((interview) => interview.report).toReversed() ?? []
  return (
    <Frame name="Interviews" className="self-start">
      {done.length ? (
        <ul className="space-y-2">
          {done.slice(0, 6).map(({ id, topic, level, startedAt, report }) => (
            <li key={id} className="flex flex-wrap items-baseline gap-x-3">
              <Link to={`/interview/${id}`} className="font-semibold underline decoration-2 underline-offset-4 hover:text-accent">{topic}, {level.toLowerCase()} level</Link>
              <span className="mr-auto text-sm text-muted">{new Date(startedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
              <span className={`hand text-xl ${/pass/i.test(report!.verdict) ? 'text-pass' : 'text-fail'}`}>{report!.verdict}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-muted">After your first <Link to="/interview" className="font-semibold underline hover:text-accent">mock interview</Link>, the report is here.</p>}
    </Frame>
  )
}

function YourAi() {
  const { person, free } = useAccount()
  const [open, setOpen] = useState<Provider>()
  return (
    <Frame name="Your AI" id="ai">
      <p className="mb-4 text-sm text-muted">
        It interviews you, reviews your code and answers questions about a chapter. {free !== undefined && person && `Without one of your own, you have ${free} short answers left today.`}
      </p>
      <Services open={open} onOpen={setOpen} />
      <div className="mt-6"><Why /></div>
    </Frame>
  )
}

const WEEKS = 12

/** One square for each day. The darker it is, the more you did. */
function Weeks({ times }: { times: number[] }) {
  const now = Date.now()
  // Weeks begin on Monday, and today is in the last one.
  const today = (new Date(now).getDay() + 6) % 7
  const counts = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const day = startOfDay(now, i - (WEEKS - 1) * 7 - today)
    return { day, count: times.filter((time) => startOfDay(time) === day).length }
  })
  const active = counts.filter(({ count }) => count).length
  return (
    <>
      <div role="img" aria-label={`Active on ${active} days`} className="grid w-fit grid-flow-col grid-rows-7 gap-1 sm:gap-1.5">
        {counts.map(({ day, count }) => (
          <span
            key={day}
            title={`${new Date(day).toLocaleDateString(undefined, { dateStyle: 'medium' })}: ${count} ${count === 1 ? 'thing' : 'things'} done`}
            className={`size-4 rounded-[5px] border-[1.5px] sm:size-5 ${day > now ? 'invisible' : count ? 'border-edge bg-accent' : 'border-line'}`}
            style={count ? { backgroundColor: `color-mix(in oklab, var(--color-accent) ${Math.min(100, 35 + count * 13)}%, var(--color-canvas))` } : undefined}
          />
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">{times.length ? `${times.length} runs and finished chapters on ${active} of these days` : 'Every run of the checks fills a square.'}</p>
    </>
  )
}

function Backup() {
  const { person } = useAccount()
  const [message, setMessage] = useState('')

  async function download() {
    const url = URL.createObjectURL(new Blob([await exportData()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `engineering-gym-${new Date().toISOString().slice(0, 10)}.json`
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
    <section className="sheet mt-16 flex flex-wrap items-center gap-3 p-5 text-sm">
      <p className="mr-auto max-w-prose text-muted">{person ? 'A backup is a file with everything in this browser, also the conversations of your interviews.' : 'Your progress lives in this browser. Keep a copy, for example once a week.'}</p>
      <button className="btn" onClick={download}>Export</button>
      <label className="btn cursor-pointer focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-accent hover:bg-ink hover:text-canvas">
        Import
        <input type="file" accept="application/json" className="sr-only" onChange={restore} />
      </label>
      <p role="status" className="w-full text-right text-muted empty:hidden">{message}</p>
    </section>
  )
}
