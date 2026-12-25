import { AnimatePresence, motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Blocks } from '@/design/Blocks'
import { Rich } from '@/design/Text'
import type { Answer } from '@/lib/db'
import { parseAnswer } from '@/lib/teaching'
import type { Asked } from './load'
import { Level, Verdict } from './Question'

type PileProps = { asked: Asked; saved?: Answer; turned: boolean; onTurn: () => void; onRated: (known: boolean) => void }

/** A pile of notes. The question is on the front of the upper one, and a strong answer is on its back. */
export function Pile({ asked: { question }, saved, turned, onTurn, onRated }: PileProps) {
  // The hidden side does not count for the height of the note.
  const side = 'note min-h-72 p-7! [backface-visibility:hidden] [grid-area:1/1] inert:absolute! inert:inset-x-0 inert:top-0 sm:p-9!'
  return (
    <div className="relative grid grid-cols-[minmax(0,1fr)] [perspective:1600px] *:[grid-area:1/1]">
      {[2, -1.5].map((tilt) => <div key={tilt} aria-hidden className="note brightness-95" style={{ '--tilt': `${tilt}deg` } as CSSProperties} />)}
      <AnimatePresence initial={false}>
        <motion.div key={question.q} className="z-1 grid grid-cols-[minmax(0,1fr)]" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -340, y: -90, rotate: -16, zIndex: 2 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
          <motion.div className="grid grid-cols-[minmax(0,1fr)] [transform-style:preserve-3d]" initial={false} animate={{ rotateY: turned ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 17 }}>
            <article className={side} inert={turned}>
              <Level question={question} saved={saved} />
              <h2 className="title my-auto py-4 text-2xl leading-tight sm:text-3xl"><Rich text={question.q} /></h2>
              <button className="btn-primary self-start" onClick={onTurn}>Turn it over</button>
            </article>
            <article className={`${side} [transform:rotateY(180deg)]`} inert={!turned}>
              <p className="text-sm font-semibold text-muted"><Rich text={question.q} /></p>
              <h2 className="hand mt-3 mb-2 text-3xl text-accent">A strong answer</h2>
              <div className="mb-auto text-[1.05rem] leading-relaxed"><Blocks items={parseAnswer(question.a)} /></div>
              <Verdict question={question} onRated={onRated} />
            </article>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
