import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { Lesson } from '../learn'
import type { Example } from '../learn/teaching'
import { useAsk } from './ask'
import { Problem, Thinking, Written } from './Claude'
import type { Message } from './config'
import { spoken } from './interview'
import { tutorQuestion } from './prompts'

const STARTERS = ['Explain the main idea in simpler words', 'Where would I need this at work?', 'Quiz me on this chapter']

/** Questions about a chapter. The conversation lasts as long as the page is open. */
export function Tutor({ lesson, open, onRun }: { lesson: Lesson; open?: Example; onRun: (example: Example) => void }) {
  const claude = useAsk()
  const [history, setHistory] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [history.length, claude.text])

  async function reply(next: Message[]) {
    setHistory(next)
    const answer = await claude.run(tutorQuestion(lesson, next))
    if (answer) setHistory([...next, { role: 'assistant', content: answer.content }])
  }

  function send(text: string) {
    if (!text.trim() || claude.busy) return
    setDraft('')
    void reply([...history, { role: 'user', content: text.trim() }])
  }

  return (
    <section aria-label="Tutor" className="flex min-h-0 flex-1 flex-col max-lg:min-h-[75vh]">
      <div className="min-h-0 flex-1 space-y-6 overflow-auto px-5 py-6 leading-relaxed" aria-live="polite" aria-busy={claude.busy}>
        {history.length === 0 && (
          <div className="flex h-full flex-col items-start justify-end gap-2">
            <p className="font-display text-xl font-semibold">What is still unclear?</p>
            <p className="mb-3 max-w-prose text-muted">Claude has read this chapter. It answers with your own key.</p>
            {STARTERS.map((text) => <button key={text} className="btn" onClick={() => send(text)}>{text}</button>)}
          </div>
        )}
        {history.map((message, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {message.role === 'user'
              ? <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-raised px-4 py-2 whitespace-pre-wrap">{spoken(message)}</p>
              : <Written text={spoken(message)} open={open} onRun={onRun} />}
          </motion.div>
        ))}
        {claude.busy && (claude.text ? <Written text={claude.text} /> : <Thinking />)}
        {claude.error && <Problem error={claude.error} onRetry={() => reply(history)} />}
        <div ref={bottom} />
      </div>
      <form
        className="flex items-end gap-2 border-t border-line bg-panel px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault()
          send(draft)
        }}
      >
        <textarea
          aria-label="Your question"
          rows={2}
          placeholder="Ask about this chapter"
          className="field min-w-0 flex-1 resize-none bg-canvas"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            send(draft)
          }}
        />
        {claude.busy ? <button type="button" className="btn" onClick={claude.stop}>Stop</button> : <button className="btn-primary" disabled={!draft.trim()}>Ask</button>}
      </form>
    </section>
  )
}
