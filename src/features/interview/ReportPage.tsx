import { motion } from 'motion/react'
import { lazy, Suspense, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Cross, Drawn, Note, Stamp, Tick, tiltOf } from '@/design/board'
import { Code, List, Rich } from '@/design/Text'
import { useAsk } from '@/features/ai/ask'
import { PROVIDERS } from '@/features/ai/config'
import { ConnectAny } from '@/features/ai/Connect'
import { price, Problem, Thinking } from '@/features/ai/ui'
import { CodeBlock } from '@/lab/Editor'
import { useAccount } from '@/lib/account'
import type { Files } from '@/lib/content'
import { deleteInterview, saveInterview, type Interview } from '@/lib/db'
import { cardOf, tracks } from '@/lib/registry'
import { turns } from './interview'
import { readReport, reportQuestion, SCORES, type Report } from './report'
import { screenOf } from './rounds'
import { useOnOpen } from './useOnOpen'

const Picture = lazy(async () => ({ default: (await import('./Whiteboard')).Picture }))

/** After the call. The report is written when this page opens for the first time. */
export function ReportPage({ interview }: { interview: Interview }) {
  const { id, provider, topic, level, defends, startedAt, used, report, reporter = '', messages, cost } = interview
  const navigate = useNavigate()
  const { services } = useAccount()
  const ai = useAsk()
  // On your other devices, there is only the report.
  const here = messages.length > 0
  const free = provider === 'call'

  async function write() {
    // If the free AI cannot do it, one of your own can.
    const answer = await ai.run(reportQuestion(free && ai.error && services.length ? { ...interview, provider: undefined } : interview))
    if (answer) await saveInterview(id, { report: readReport(answer.text), reporter: answer.model, cost: cost + answer.cost })
  }
  useOnOpen(() => report || void write())

  async function remove() {
    if (!confirm('Delete this interview and its report?')) return
    await deleteInterview(id)
    navigate('/interview')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-14 px-5 py-12">
      <header>
        <p className="hand text-2xl text-accent">{defends ? `Your code for “${cardOf(defends)?.title ?? topic}”` : topic}, {level.toLowerCase()} level</p>
        {report ? <Verdict report={report} /> : <h1 className="title mt-2 text-5xl">Your report</h1>}
        {here && report && PROVIDERS.gemini.backups.includes(reporter) && !ai.busy && !ai.error && (
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            Another model wrote this, because the best one was busy or used up for today. It can be less exact, or too kind.
            <button className="btn" onClick={write}>Write it again</button>
          </p>
        )}
        {ai.busy && <div className="mt-5 space-y-2"><Thinking label="Reading the whole conversation" /><p className="text-sm text-faint">This can take a minute or two. Keep the page open.</p></div>}
        {ai.error && <div className="mt-5"><Problem error={ai.error} onRetry={write} /></div>}
      </header>
      {report && <Findings report={report} />}
      {free && !services.length && (report || ai.error) && (
        <section className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <Heading>The next call</Heading>
            <p className="text-lg text-pretty text-muted">This one was free, and one is all that this site can pay for. With an AI of your own you get more of them, longer ones, and somebody who looks at your screen while you work. Some of these AIs are free, too, up to a limit.</p>
          </div>
          <ConnectAny problem="It takes about two minutes." onRetry={() => (report ? navigate('/interview') : void write())} />
        </section>
      )}
      {here ? <Record interview={interview} /> : <p className="text-muted">What you said, wrote and drew is only in the browser where you had this interview.</p>}
      <footer className="flex flex-wrap items-center gap-3 border-t-[1.5px] border-dashed border-edge pt-6 text-sm">
        <p className="mr-auto text-muted">{new Date(startedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}, {Math.max(1, Math.round(used / 60_000))} min, {free ? 'free' : price(cost)}{provider === 'gemini' && ', or nothing without billing'}</p>
        <button className="btn" onClick={remove}>Delete</button>
        <Link to="/interview" className="btn-primary">New interview</Link>
      </footer>
    </div>
  )
}

/** What you drew, wrote and said. */
function Record({ interview: { topic, messages, board = [], code } }: { interview: Interview }) {
  return (
    <section>
      {board.length > 0 && (
        <>
          <Heading>Your whiteboard</Heading>
          <div className="sheet mb-8 overflow-hidden">
            <Suspense fallback={<p className="p-5 text-sm text-muted">Opening the whiteboard…</p>}><Picture elements={board} /></Suspense>
          </div>
        </>
      )}
      {Object.entries(screenOf(topic) === 'project' ? (JSON.parse(code) as Files) : { 'Your editor': code }).map(([name, text]) => text.trim() && <Fold key={name} title={name}><CodeBlock code={text} /></Fold>)}
      <Fold title="Transcript">
        <div className="space-y-4">
          {turns(messages).map(({ who, text, shown, nods }, i) => (
            <div key={i} className="max-w-prose">
              <p className="text-sm text-faint">{nods ? 'Interviewer nods' : who === 'You' && !text ? 'You worked' : who}</p>
              <p className={`whitespace-pre-wrap ${who === 'You' ? 'text-muted' : ''}`}>{text}</p>
              {shown.map(([name, content]) => (
                <details key={name} className="mt-1 text-sm">
                  <summary className="cursor-pointer text-faint hover:text-accent">{name === 'board' ? 'the whiteboard, as text' : (PLACES[name] ?? name)}</summary>
                  <div className="mt-2"><Code>{content}</Code></div>
                </details>
              ))}
            </div>
          ))}
        </div>
      </Fold>
    </section>
  )
}

/** The names of what somebody shows. */
export const PLACES: Record<string, string> = { editor: 'the editor', board: 'the whiteboard', task: 'your task', change: 'what changed on your sheet' }

export function Verdict({ report: { verdict, summary } }: { report: Report }) {
  const good = /pass/i.test(verdict)
  return (
    <>
      <h1 aria-label={verdict} className={`mt-6 mb-10 w-fit ${good ? 'text-pass' : 'text-fail'}`}><Stamp scraps={good}>{verdict}</Stamp></h1>
      <p className="mt-4 max-w-prose text-lg leading-relaxed"><Rich text={summary} /></p>
    </>
  )
}

const Heading = ({ children }: { children: ReactNode }) => <h2 className="title mb-5 text-3xl">{children}</h2>

const Fold = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <details className="group border-t-[1.5px] border-line last:border-b-[1.5px]">
    <summary className="flex items-baseline gap-4 py-4 text-lg font-bold marker:content-none hover:text-accent">
      <span className="mr-auto">{title}</span>
      <span aria-hidden className="text-faint transition-transform group-open:rotate-45">+</span>
    </summary>
    <div className="pb-6">{children}</div>
  </details>
)

const Wave = ({ delay = 0 }) => <Drawn viewBox="0 0 25 24" className="size-5" delay={delay} paths={['M3 14C6 6 10 8 13 12S20 17 23 9']} />
const RESULTS = {
  met: { say: 'Met', colour: 'text-pass', mark: Tick },
  partly: { say: 'Partly', colour: 'text-accent', mark: Wave },
  missed: { say: 'Missed', colour: 'text-fail', mark: Cross },
}

/** The sheet of the call, with a mark on every line, as somebody with a pen would do it. */
const Marked = ({ sheet }: { sheet: NonNullable<Report['sheet']> }) => (
  <section>
    <Heading>Your sheet, line by line</Heading>
    <ul className="sheet divide-y-[1.5px] divide-line px-5">
      {sheet.map(({ line, result, moment }, i) => {
        const { say, colour, mark: Mark } = RESULTS[result]
        return (
          <li key={i} className="grid grid-cols-[2.2rem_minmax(0,1fr)] gap-x-2 py-3.5 sm:grid-cols-[2.2rem_minmax(0,1fr)_5rem]">
            <span aria-hidden className={`pt-0.5 ${colour}`}><Mark delay={i * 0.12} /></span>
            <div>
              <p className="font-bold"><Rich text={line} /></p>
              <p className="text-muted"><Rich text={moment} /></p>
            </div>
            <span className={`hand text-xl leading-tight max-sm:col-start-2 sm:text-right ${colour}`}>{say}</span>
          </li>
        )
      })}
    </ul>
  </section>
)

/** What somebody said about themselves, and how to say it better. */
const Introduction = ({ introduction: { strong, leaveOut, better } }: { introduction: NonNullable<Report['introduction']> }) => (
  <section>
    <Heading>Your introduction</Heading>
    <div className="grid items-start gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <dl className="space-y-4 leading-relaxed">
        {([['What was strong', strong], ['What to leave out', leaveOut]] as const).map(([label, text]) => text && <div key={label}><dt className="text-sm text-muted">{label}</dt><dd><Rich text={text} /></dd></div>)}
        <p className="text-sm text-faint">It did not count for the result.</p>
      </dl>
      {better && <div className="note leading-relaxed" style={{ rotate: '-0.6deg' }}><p className="hand mb-1 text-2xl">Say this out loud</p><p><Rich text={better} /></p></div>}
    </div>
  </section>
)

export function Findings({ report }: { report: Report }) {
  const { introduction, sheet = [] } = report
  return (
    <>
      <section className="grid gap-x-10 gap-y-7 sm:grid-cols-2" aria-label="Scores">
        {(Object.keys(SCORES) as (keyof typeof SCORES)[]).map((key, i) => {
          const { score, why } = report.scores[key]
          return (
            <div key={key}>
              <p className="flex justify-between"><span className="font-bold">{SCORES[key]}</span><span className="text-muted tabular-nums">{score} of 5</span></p>
              <div aria-hidden className="my-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="h-3 flex-1 overflow-hidden rounded-full border-[1.5px] border-edge">
                    {n <= Number(score) && <motion.span className="block h-full origin-left bg-note" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 * i + 0.1 * n, duration: 0.25 }} />}
                  </span>
                ))}
              </div>
              <p className="text-sm text-muted"><Rich text={why} /></p>
            </div>
          )
        })}
      </section>

      {sheet.length > 0 && <Marked sheet={sheet} />}
      {introduction && Object.values(introduction).some(Boolean) && <Introduction introduction={introduction} />}

      {report.questions.length > 0 && (
        <section>
          <Heading>Question by question</Heading>
          {report.questions.map((q) => (
            <Fold key={q.question} title={<Rich text={q.question} />}>
              <dl className="max-w-prose space-y-4 leading-relaxed">
                {([['You said', q.said], ['What was strong', q.good], ['What was missing', q.missing]] as const).map(([label, text]) => text && (
                  <div key={label}><dt className="text-sm text-muted">{label}</dt><dd><Rich text={text} /></dd></div>
                ))}
                <div className="note"><dt className="hand text-xl">A stronger answer</dt><dd><Rich text={q.better} /></dd></div>
              </dl>
            </Fold>
          ))}
        </section>
      )}

      {report.work && (
        <section>
          <Heading>How you worked</Heading>
          <p className="max-w-prose leading-relaxed"><Rich text={report.work} /></p>
        </section>
      )}

      {report.missed.length > 0 && (
        <section>
          <Heading>Concepts you missed</Heading>
          <dl className="max-w-prose divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
            {report.missed.map((m) => (
              <div key={m.concept} className="py-3"><dt className="font-bold"><Rich text={m.concept} /></dt><dd className="text-muted"><Rich text={m.explanation} /></dd></div>
            ))}
          </dl>
        </section>
      )}

      <section>
        <Heading>What to do next</Heading>
        <List items={report.improve} />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {report.revise.map((r, i) => {
            // Reports from before the move to Engineering Gym have other paths, but the same last part.
            const place = cardOf(r.link.split('/').at(-1))
            return (
              <li key={r.topic} className="grid">
                <Note to={place?.path} colour={place && tracks[place.track]!.colour} tilt={tiltOf(r.topic)} index={i}>
                  <span className="title text-lg leading-tight">{place?.title ?? r.topic}</span>
                  <span className="mt-1 text-sm"><Rich text={r.why} /></span>
                </Note>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
