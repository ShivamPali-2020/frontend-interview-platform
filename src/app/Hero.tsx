import { motion, useMotionValue, useSpring } from 'motion/react'
import { useState, type PointerEvent, type ReactNode } from 'react'
import { CURSORS, Pointer } from '@/design/board'
import { Diagram, type Box, type Wire } from '@/design/Diagram'
import { useCalm } from '@/design/look'

const BOXES: Box[] = [
  { id: 'phone', label: 'Phone', x: 4, y: 40, w: 130, colour: 'blue' },
  { id: 'cache', label: 'Edge cache', x: 210, y: 40, w: 132, colour: 'yellow' },
  { id: 'pages', label: 'Static pages', x: 418, y: 40, w: 148 },
  { id: 'queue', label: 'Waiting room', x: 206, y: 172, w: 140, colour: 'pink' },
  { id: 'seats', label: 'Seat service', x: 418, y: 172, w: 148, colour: 'green' },
  { id: 'pay', label: 'Payment', x: 210, y: 300, w: 132, colour: 'violet' },
]
const WIRES: Wire[] = [['phone', 'cache'], ['cache', 'pages'], ['cache', 'queue'], ['queue', 'seats'], ['queue', 'pay']]
const NOTES = [
  { text: '15 lakh fans arrive', x: 6, y: 24 },
  { text: 'a seat is held', x: 440, y: 268 },
  { text: 'for 7 minutes', x: 440, y: 294 },
  { text: 'go on, move a box', x: 6, y: 340 },
]

/** The first screen: a design that draws itself, and three people on the board. */
export function Hero({ children }: { children: ReactNode }) {
  const calm = useCalm()
  const [here, setHere] = useState(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 500, damping: 40 }

  // Your own mouse gets a name, like everybody's on a shared board.
  function follow({ currentTarget, clientX, clientY, pointerType }: PointerEvent) {
    if (pointerType !== 'mouse') return
    const area = currentTarget.getBoundingClientRect()
    x.set(clientX - area.x + 12)
    y.set(clientY - area.y + 18)
    setHere(true)
  }

  return (
    <section onPointerMove={follow} onPointerLeave={() => setHere(false)} className="relative grid items-center gap-x-14 gap-y-12 py-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:py-16">
      <div>{children}</div>
      <div className="relative">
        <Diagram label="A design for selling tickets: phone, edge cache, waiting room, seat service and payment" width={570} height={362} boxes={BOXES} wires={WIRES} notes={NOTES} />
        {/* They start and rest where nothing is drawn, because in "Calm" they stay there. */}
        <motion.div aria-hidden className="pointer-events-none absolute top-[27%] left-[64%]" animate={calm ? undefined : { x: [0, -82, -32, 28, 0], y: [0, 112, 62, 138, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}>
          <Pointer name="Your friend" colour={CURSORS.Friend} />
        </motion.div>
        <motion.div aria-hidden className="pointer-events-none absolute top-[50%] left-[6%] max-sm:hidden" animate={calm ? undefined : { x: [0, 140, 190, 110, 0], y: [0, 20, -40, 50, 0] }} transition={{ duration: 21, repeat: Infinity, ease: 'easeInOut' }}>
          <Pointer name="Interviewer" colour={CURSORS.Interviewer} />
        </motion.div>
      </div>
      <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-10" style={{ x: useSpring(x, spring), y: useSpring(y, spring) }} animate={{ opacity: here && !calm ? 1 : 0 }}>
        <span className="block rounded-[4px_12px_12px_12px] px-2.5 py-0.5 text-sm font-bold text-white" style={{ background: CURSORS.You }}>You</span>
      </motion.div>
    </section>
  )
}
