import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { spoken } from '@/features/interview/interview'
import type { Chapter } from '@/kinds/chapters/load'
import type { Example } from '@/lib/teaching'
import { useAsk } from './ask'
import type { Message } from './config'
import { tutorQuestion } from './prompts'
import { Problem, Thinking, useWho, Written } from './ui'

const STARTERS = ['Explain the main idea in simpler words', 'Where would I need this at work?', 'Quiz me on this chapter']

/** Questions about a chapter. The conversation lasts as long as the page is open. */
export function Tutor({ lesson, open, onRun }: { lesson: Chapter; open?: Example; onRun: (example: Example) => void }) {
  const ai = useAsk()
  const who = useWho()
  const [history, setHistory] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [history.length, ai.text])

  async function reply(next: Message[]) {
    setHistory(next)
    const answer = await ai.run(tutorQuestion(lesson, next))
    if (answer) setHistory([...next, { role: 'assistant', content: answer.content }])
  }

  function send(text: string) {
    if (!text.trim() || ai.busy) return
    setDraft('')
    void reply([...history, { role: 'user', content: text.trim() }])
  }

  return (
    <section aria-label="Tutor" className="sheet flex min-h-0 flex-1 flex-col overflow-hidden max-lg:min-h-[75vh]">
      <div className="min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain px-5 py-6 leading-relaxed" aria-live="polite" aria-busy={ai.busy}>
        {history.length === 0 && (
          <div className="flex h-full flex-col items-start justify-end gap-2">
            <p className="title text-2xl">What is still unclear?</p>
            <p className="mb-3 max-w-prose text-muted">The tutor has read this chapter.{who && ` ${who}.`}</p>
            {STARTERS.map((text) => <button key={text} className="btn" onClick={() => send(text)}>{text}</button>)}
          </div>
        )}
        {history.map((message, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {message.role === 'user'
              ? <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-note px-4 py-2 whitespace-pre-wrap text-pen">{spoken(message)}</p>
              : <Written text={spoken(message)} open={open} onRun={onRun} />}
          </motion.div>
        ))}
        {ai.busy && (ai.text ? <Written text={ai.text} /> : <Thinking />)}
        {ai.error && <Problem error={ai.error} onRetry={() => reply(history)} />}
        <div ref={bottom} />
      </div>
      <form
        className="flex items-end gap-2 border-t-[1.5px] border-line px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault()
          send(draft)
        }}
      >
        <textarea
          aria-label="Your question"
          rows={2}
          placeholder="Ask about this chapter"
          className="field min-w-0 flex-1 resize-none"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            send(draft)
          }}
        />
        {ai.busy ? <button type="button" className="btn" onClick={ai.stop}>Stop</button> : <button className="btn-primary" disabled={!draft.trim()}>Ask</button>}
      </form>
    </section>
  )
}
