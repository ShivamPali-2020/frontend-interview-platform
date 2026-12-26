import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { use, useState, ViewTransition } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Blocks } from '@/design/Blocks'
import { Note, tiltOf } from '@/design/board'
import { Folder } from '@/design/Folder'
import { Footer, Heading, Lesson, Page, Title } from '@/design/Lesson'
import { Pills } from '@/design/Pills'
import { List, Rich, Section } from '@/design/Text'
import { Tutor } from '@/features/ai/Tutor'
import { docTitle } from '@/features/docs/docs'
import { DocsFrame } from '@/features/docs/DocsFrame'
import { GoOn } from '@/features/path/GoOn'
import { QuestionCard } from '@/features/questions/Question'
import { Wrong } from '@/features/support/SupportNote'
import { Lab } from '@/lab/Lab'
import { getAnswers, getLessons, saveLesson, type LessonProgress } from '@/lib/db'
import { cardOf, tracks, type Card } from '@/lib/registry'
import type { Example } from '@/lib/teaching'
import { loadChapter, type Chapter as Loaded } from './load'
import { Picture } from './visuals'

const TABS = ['Learn', 'Practise', 'Interview'] as const
type Tab = (typeof TABS)[number]

export default function Chapter({ card }: { card: Card }) {
  const lesson = use(loadChapter(card))
  const progress = useLiveQuery(async () => (await getLessons()).find((l) => l.slug === lesson.slug) ?? { slug: lesson.slug }, [lesson.slug])
  const answers = useLiveQuery(getAnswers)
  // In the address, so that the way back leads to the same tab.
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((name) => name.toLowerCase() === params.get('step')) ?? 'Learn'
  const examples = lesson.steps.flatMap((step) => step.blocks.flatMap((b) => (typeof b === 'object' && 'run' in b ? b : [])))
  const [example, setExample] = useState(examples[0])
  // An example from the tutor. It opens in the lab until you go on.
  const [tried, setTried] = useState<Example>()
  const [version, setVersion] = useState<'before' | 'after'>('before')
  // The lab, the tutor, or the path of an official page.
  const [side, setSide] = useState('lab')

  const save = (changes: Parameters<typeof saveLesson>[1]) => void saveLesson(lesson.slug, changes)
  const part = tracks[lesson.track]!.parts?.[lesson.part! - 1]
  const open = tried ?? (tab === 'Learn' ? example : undefined)
  // No help while you solve.
  const solving = tab === 'Practise' && !progress?.fixOpen
  const shown = solving && side === 'tutor' ? 'lab' : side

  function turnTo(next: Tab) {
    setParams({ step: next.toLowerCase() }, { replace: true })
    setTried(undefined)
  }

  function run(next: Example, fromTutor = false) {
    setTried(fromTutor ? next : undefined)
    if (!fromTutor) setExample(next)
    setSide('lab')
  }

  return (
    <div data-full className="workspace lg:grid-cols-2">
      <Folder label="Chapter" tabs={TABS} value={tab} onChange={turnTo}>
        {/* A new key per tab starts each one at the top. It waits for what is on it, or it could not find the old place. */}
        {(tab === 'Learn' || (progress && answers)) && <Page key={tab}>
          {tab === 'Learn' && (
            <>
              <Lesson lesson={lesson} picture={<Picture visual={lesson.visual} />} open={open} onRun={run}>
                <ViewTransition name={`note-${lesson.slug}`} default="none" share="auto">
                  <div className="note mb-6 w-fit max-w-full">
                    {part && <p className="hand text-xl">Part {lesson.part}, {part.title}</p>}
                    <Title>{lesson.title}</Title>
                  </div>
                </ViewTransition>
              </Lesson>
              <section className="grid max-w-prose gap-6 sm:grid-cols-2">
                <Section title="Do this"><List items={lesson.practices.do} /></Section>
                <Section title="Avoid this"><List items={lesson.practices.avoid} /></Section>
              </section>
              <section>
                <Heading>Read the official docs</Heading>
                <ul className="flex flex-wrap gap-2">
                  {lesson.docs.map((path) => (
                    <li key={path}><a href="#side" className="btn" onClick={(e) => { if (innerWidth >= 1024) e.preventDefault(); setSide(path) }}>{docTitle(path)}</a></li>
                  ))}
                </ul>
              </section>
              <Footer><button className="btn-primary px-5 py-2.5 text-base" onClick={() => { save({ learned: true }); turnTo('Practise') }}>I get it. Give me a real problem</button></Footer>
            </>
          )}
          {tab === 'Practise' && progress && <Practice lesson={lesson} progress={progress} save={save} onFix={() => setVersion('after')} onDone={() => turnTo('Interview')} />}
          {tab === 'Interview' && progress && answers && (
            <>
              <Title>Now explain it</Title>
              <Section title="What a senior engineer weighs up"><List items={lesson.review} /></Section>
              <div className="space-y-4">
                {lesson.questions.map((q) => <QuestionCard key={q.q} question={q} saved={answers.find((a) => a.question === q.q)} />)}
              </div>
              {part && <p className="max-w-prose">Too easy? <Link to={`/interview/quick?${new URLSearchParams({ level: 'Advanced', part: part.title })}`} className="font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink">Take the advanced questions about “{part.title}”</Link>, with code that you can run.</p>}
              <Footer>
                <button className="btn mr-auto" onClick={() => save({ doneAt: progress.doneAt ? undefined : Date.now() })}>
                  {progress.doneAt ? 'Finished. Mark as unfinished' : 'Mark as finished'}
                </button>
                <GoOn slug={lesson.slug} onClick={() => progress.doneAt || save({ doneAt: Date.now() })} />
              </Footer>
            </>
          )}
          <Wrong />
        </Page>}
      </Folder>

      <div id="side" className="flex min-h-0 min-w-0 scroll-mt-(--header) flex-col gap-1">
        <Pills
          label="Lab, tutor or documentation"
          options={['lab', 'tutor', ...lesson.docs]}
          value={shown}
          onChange={setSide}
          show={(name) => (name === 'lab' ? 'Lab' : name === 'tutor' ? 'Tutor' : docTitle(name)!)}
          locked={(name) => (name === 'tutor' && solving ? 'The tutor comes back after the practice' : undefined)}
          className="min-h-11 shrink-0 overflow-x-auto [scrollbar-width:none]"
        />
        {/* The lab and the tutor stay alive behind the docs, so nothing is lost. */}
        <div className={shown === 'lab' ? 'contents' : 'hidden'}>
          {open
            ? <Lab key={open.run} files={{ [open.file]: open.run }} />
            : <Lab key={version} files={lesson[version]} compare={version === 'after' ? lesson.before : undefined} check={lesson.check} version={version} onVersion={progress?.fixOpen ? setVersion : undefined} />}
        </div>
        <div className={shown === 'tutor' ? 'contents' : 'hidden'}><Tutor lesson={lesson} open={open} onRun={(example) => run(example, true)} /></div>
        {lesson.docs.includes(shown) && <DocsFrame path={shown} />}
      </div>
    </div>
  )
}

type PracticeProps = {
  lesson: Loaded
  progress: LessonProgress
  save: (changes: Omit<LessonProgress, 'slug'>) => void
  onFix: () => void
  onDone: () => void
}

/** The story problem: see it break, guess, fix it yourself, compare. */
function Practice({ lesson, progress, save, onFix, onDone }: PracticeProps) {
  const [twistOpen, setTwistOpen] = useState(false)
  const { prediction } = progress
  const guessed = prediction !== undefined
  const related = lesson.practice.flatMap((slug) => cardOf(slug) ?? [])

  return (
    <>
      <Title>{lesson.practiceTitle}</Title>
      <Blocks items={lesson.story} />

      <section>
        <Heading>See it happen</Heading>
        <ol className="max-w-prose list-decimal space-y-1.5 pl-5 marker:font-bold marker:text-accent">
          {lesson.observe.map((step) => <li key={step}><Rich text={step} /></li>)}
        </ol>
        <a href="#side" className="mt-3 inline-block font-semibold text-accent underline lg:hidden">Open the lab</a>
      </section>

      <section>
        <Heading>What do you think?</Heading>
        <p className="mb-4 max-w-prose"><Rich text={lesson.predict.question} /></p>
        <div className="grid max-w-prose gap-2">
          {lesson.predict.options.map((option, i) => {
            const right = i === lesson.predict.answer
            const look = !guessed ? 'border-edge bg-panel hover:bg-note hover:text-pen' : right ? 'border-pass' : i === prediction ? 'border-fail' : 'border-line text-muted'
            return (
              <button key={option} disabled={guessed} onClick={() => save({ prediction: i })} className={`flex items-baseline justify-between gap-4 rounded-2xl border-[1.5px] px-4 py-3 text-left transition-colors ${look}`}>
                <span><Rich text={option} /></span>
                {guessed && (right || i === prediction) && (
                  <span className={`shrink-0 text-sm font-semibold ${right ? 'text-pass' : 'text-fail'}`}>{right ? (i === prediction ? 'You called it' : 'This one') : 'Your guess'}</span>
                )}
              </button>
            )
          })}
        </div>
        {guessed && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 max-w-prose"><Rich text={lesson.predict.why} /></motion.p>}
      </section>

      <Note tilt={-0.6} className="max-w-prose">
        <h2 className="hand mb-1 text-3xl">Your turn</h2>
        <p><Rich text={lesson.challenge} /></p>
        {!progress.fixOpen && <button className="btn mt-4 self-start" onClick={() => { save({ fixOpen: true }); onFix() }}>Explain it and show the solution</button>}
      </Note>

      {progress.fixOpen && (
        <>
          <section className="rise">
            <Heading>Why it happened</Heading>
            <Blocks items={lesson.discovery} />
          </section>
          <section>
            <Heading>How the team solved it</Heading>
            <Blocks items={lesson.fix} />
          </section>
          {lesson.twist && (
            <section>
              <Heading>Then this happened</Heading>
              <p className="max-w-prose"><Rich text={lesson.twist.story} /></p>
              {twistOpen
                ? <div className="rise mt-4"><Blocks items={lesson.twist.answer} /></div>
                : <button className="btn mt-4" onClick={() => setTwistOpen(true)}>I have an answer, show yours</button>}
            </section>
          )}
          {related.length > 0 && (
            <section>
              <Heading>Practise it further</Heading>
              <ul className="grid gap-4 sm:grid-cols-2">
                {related.map((c, i) => (
                  <li key={c.slug} className="grid">
                    <Note to={c.path} colour={tracks[c.track]!.colour} tilt={tiltOf(c.slug)} index={i}>
                      <span className="title text-lg leading-tight">{c.title}</span>
                      <span className="mt-1 text-sm text-muted">{c.concepts?.join(', ')}</span>
                    </Note>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <Footer><button className="btn-primary px-5 py-2.5 text-base" onClick={onDone}>Go to the interview questions</button></Footer>
    </>
  )
}
