import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useCalm } from '@/design/look'
import { Code } from './Code'
import { Lifter } from './Lifter'
import { PLATES, rupees, type Plate } from './support'
import { Things } from './Things'

const TREATS = PLATES.filter(({ name }) => name === 'Chai' || name === 'Coffee')

/** "That's a set!" One plate for each solved problem, and up goes the bar. On the back is the code to pay. */
export default function SetDone({ solved, onRest }: { solved: number; onRest: (days: 1 | 30) => void }) {
  const calm = useCalm()
  const [step, setStep] = useState(calm ? 6 : 0)
  const [treat, setTreat] = useState<Plate>()
  const note = useRef<HTMLElement>(null)
  useEffect(() => {
    if (step > 5) return
    const timer = setTimeout(() => setStep(step + 1), step ? 230 : 900)
    return () => clearTimeout(timer)
  }, [step])
  /** The button that you clicked is gone then, so the keyboard needs a new place. */
  function turn(plate?: Plate) {
    setTreat(plate)
    note.current!.focus()
  }
  return (
    <motion.aside ref={note} tabIndex={-1} aria-label="Five more solved" className="fixed inset-x-3 bottom-3 z-20 perspective-distant sm:right-5 sm:bottom-5 sm:left-auto sm:w-82" initial={calm ? false : { opacity: 0, y: 120, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: 120, rotate: 6, transition: { duration: calm ? 0 : 0.25 } }} transition={{ type: 'spring', stiffness: 160, damping: 17 }}>
      {/* The key turns it over. */}
      <motion.div key={treat?.name ?? ''} data-note="yellow" className="note border-[1.5px] border-edge shadow-2xl!" initial={calm || (!treat && step < 6) ? false : { rotateY: treat ? 90 : -90 }} animate={{ rotateY: 0 }} transition={{ type: 'spring', stiffness: 210, damping: 19 }}>
        {treat ? (
          <div className="flex flex-col items-center text-center">
            <h2 className="title text-2xl">{treat.name}, {rupees(treat.rupees)}</h2>
            <Code sum={treat.rupees} className="w-44" />
            <Link to={`/support?plate=${treat.name}&paid=1`} className="btn mt-3 py-2 text-base pointer-fine:bg-ink pointer-fine:text-canvas" onClick={() => onRest(30)}>Done! Put my name on the wall</Link>
            <button className="mt-3 text-sm font-semibold underline" onClick={() => turn()}>Turn it back</button>
          </div>
        ) : (
          <>
            <div className="pointer-events-none mx-auto -mt-2 w-full max-w-60"><Lifter plates={PLATES.slice(0, step)} lifted={step > 5} onTake={() => {}} /></div>
            <h2 className="title mt-1 text-3xl">That’s a set!</h2>
            <p className="mt-1 leading-snug">{solved} problems solved. Rest a minute. If the Gym helps you, treat me to something.</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {TREATS.map((plate) => (
                <button key={plate.name} className="group flex flex-col items-center rounded-2xl border-[1.5px] border-pen bg-white/70 px-2 pt-6 pb-2 leading-tight transition-colors hover:bg-white" onClick={() => turn(plate)}>
                  <Things plates={[plate]} large className="h-15" />
                  <span className="mt-1.5"><b>{plate.name}</b> {rupees(plate.rupees)}</span>
                </button>
              ))}
            </div>
            <p className="mt-3.5 flex justify-between text-sm font-semibold">
              <button className="underline" onClick={() => onRest(1)}>Not today</button>
              <button className="underline" onClick={() => onRest(30)}>I already supported</button>
            </p>
          </>
        )}
      </motion.div>
    </motion.aside>
  )
}
