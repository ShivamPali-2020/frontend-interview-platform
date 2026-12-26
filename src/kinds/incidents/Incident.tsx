import { useLiveQuery } from 'dexie-react-hooks'
import { use, useState, type CSSProperties } from 'react'
import { Cross, Tick, tiltOf } from '@/design/board'
import { Rich, Section } from '@/design/Text'
import { QuestionCard } from '@/features/questions/Question'
import Build from '@/kinds/apps/Build'
import { loadApp, type App } from '@/kinds/apps/load'
import { getAnswers } from '@/lib/db'
import type { Card } from '@/lib/registry'
import type { IncidentBrief } from '.'

/** An app that broke. The evidence stands where other exercises say what goes wrong. */
export default function Incident({ card }: { card: Card }) {
  const { report, ...incident } = use(loadApp(card)) as App & IncidentBrief
  const answers = useLiveQuery(getAnswers)
  // The names that you have tried, the last one at the end. They are still there after a look at another tab.
  const [named, setNamed] = useState<string[]>([])
  return (
    <Build
      card={card}
      evidence={<Evidence incident={incident} named={named} onName={(name) => setNamed([...named.filter((other) => other !== name), name])} />}
      report={answers && <QuestionCard question={report} saved={answers.find(({ question }) => question === report.q)} />}
    />
  )
}

const LEVELS: Record<string, string> = { ERROR: 'text-fail', WARN: 'text-accent' }

type EvidenceProps = { incident: Pick<IncidentBrief, 'reports' | 'log' | 'problem' | 'suspects'>; named: string[]; onName: (name: string) => void }

/** What people say, what the machines have seen, and who it could have been. */
function Evidence({ incident: { reports, log, problem, suspects }, named, onName }: EvidenceProps) {
  const last = suspects.find(({ name }) => name === named.at(-1))
  return (
    <>
      <Section title="What people say">
        <ul className="space-y-3">
          {reports.map(({ who, at, says }) => (
            <li key={says} className="w-fit rounded-[4px_18px_18px_18px] border-[1.5px] border-line px-4 py-2.5">
              <p className="flex gap-3 text-sm"><b>{who}</b><span className="text-faint tabular-nums">{at}</span></p>
              <p><Rich text={says} /></p>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="What the log says">
        <ol className="space-y-1.5 rounded-2xl border-[1.5px] border-line bg-raised/50 px-4 py-3 font-mono text-xs">
          {log.map((line, i) => {
            const [time, level = '', ...text] = line.split(' ')
            return (
              <li key={i} className="flex gap-3">
                <span className="shrink-0 text-faint">{time}</span>
                <span className="min-w-0 wrap-anywhere"><b className={LEVELS[level] ?? 'text-muted'}>{level}</b> {text.join(' ')}</span>
              </li>
            )
          })}
        </ol>
      </Section>
      <Section title="Make it happen"><p><Rich text={problem} /></p></Section>
      <Section title="What was it?">
        <p className="text-muted">Decide before you change anything. The messages and the log speak against all of them but one.</p>
        <ul className="mt-5 grid grid-cols-2 gap-4">
          {suspects.map(({ name, guilty }) => (
            <li key={name}>
              <button aria-pressed={name === last?.name} onClick={() => onName(name)} style={{ '--tilt': `${tiltOf(name)}deg` } as CSSProperties} className="note note-link size-full min-h-28 p-4 text-left leading-snug font-semibold">
                {name}
                {named.includes(name) && <span className="mt-auto ml-auto">{guilty ? <Tick className="size-9 text-pass" /> : <Cross className="size-7 text-fail" />}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite">
          {last && <p key={last.name} className="rise mt-5"><b className={last.guilty ? 'text-pass' : 'text-fail'}>{last.guilty ? 'Yes, this was it.' : 'Not this one.'}</b> <Rich text={last.why} /></p>}
        </div>
      </Section>
    </>
  )
}
