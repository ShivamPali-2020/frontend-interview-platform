import { AnimatePresence, motion } from 'motion/react'
import { Pointer, CURSORS } from '@/design/board'
import { useCalm } from '@/design/look'
import { load, sumOf, type Plate } from './support'

const INK = '#17161c'
const spring = { type: 'spring', stiffness: 170, damping: 15 } as const
/** How high the bar is: on the shoulders, or above the head. */
const LOW = 196
const HIGH = 92

/**
 * Somebody with a bar on the shoulders. Every plate makes it heavier: the knees bend, the bar bends, and it hangs down on the
 * heavier side. With `lifted`, you help, and the bar goes up.
 */
export function Lifter({ plates, lifted, onTake }: { plates: readonly Plate[]; lifted: boolean; onTake: (plate: Plate) => void }) {
  const calm = useCalm()
  const [left, right] = load(plates)
  const weight = Math.min(1, sumOf(plates) / 1200)
  const tilt = lifted ? 0 : Math.max(-7, Math.min(7, ((sumOf(right) - sumOf(left)) / Math.max(200, sumOf(plates))) * 11))
  const squat = lifted ? 0 : weight * 26
  const bar = lifted ? HIGH : LOW + squat
  const bend = weight * 16
  const move = calm ? { duration: 0 } : spring

  return (
    <div className="relative">
      <svg viewBox="0 0 640 400" aria-hidden className="w-full overflow-visible" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M36 376H604" strokeWidth="2.4" strokeDasharray="1 9" />
        <ellipse cx="320" cy="377" rx="96" ry="7" fill="#17161c1c" stroke="none" />
        {/* Legs, body and head sink together. */}
        <motion.path initial={false} animate={{ d: `M300 ${292 + squat}C${288 - squat * 1.5} ${318 + squat * 0.6} ${286 - squat * 1.2} ${336 + squat * 0.3} 290 360M340 ${292 + squat}C${352 + squat * 1.5} ${318 + squat * 0.6} ${354 + squat * 1.2} ${336 + squat * 0.3} 350 360` }} transition={move} stroke="#3b3946" strokeWidth="25" />
        <path d="M269 376h36v-15c0 -4 -3 -7 -7 -7h-12c-2 7 -8 10 -14 12c-5 2 -6 6 -3 10zM371 376h-36v-15c0 -4 3 -7 7 -7h12c2 7 8 10 14 12c5 2 6 6 3 10z" fill="#ffd84d" />
        <motion.g initial={false} animate={{ y: squat }} transition={move}>
          <path d="M282 206c12 -9 64 -9 76 0c5 28 2 60 -2 90c-14 8 -58 8 -72 0c-4 -30 -7 -62 -2 -90z" fill="#7b5cff" />
          <path d="M302 246h36M307 238v16M333 238v16" stroke="#fff" strokeWidth="4.5" />
          <path d="M308 176h24v24c0 9 -24 9 -24 0z" fill="#c98d62" />
          <Head strain={lifted ? 0 : weight} happy={lifted} />
        </motion.g>
        {/* The bar with everything on it, and the hands. */}
        <motion.g initial={false} animate={{ y: bar, rotate: tilt }} transition={move} style={{ transformOrigin: '320px 0px', transformBox: 'view-box' }}>
          <motion.path initial={false} animate={{ d: `M72 ${bend}Q320 ${-bend} 568 ${bend}` }} transition={move} strokeWidth="9" />
          <motion.path initial={false} animate={{ d: `M72 ${bend}Q320 ${-bend} 568 ${bend}` }} transition={move} stroke="#dedde5" strokeWidth="4.5" />
          <Side plates={left} side={-1} bend={bend} onTake={onTake} />
          <Side plates={right} side={1} bend={bend} onTake={onTake} />
        </motion.g>
        <Arms bar={bar} tilt={tilt} squat={squat} move={move} />
      </svg>
      <AnimatePresence>
        {lifted && (
          <motion.span className="absolute left-[84%]" style={{ top: `${(HIGH + bend + 5) / 4}%` }} initial={calm ? false : { opacity: 0, x: 40, y: 130 }} animate={{ opacity: 1, x: 0, y: 0 }} exit={{ opacity: 0 }} transition={{ ...move, delay: calm ? 0 : 0.05 }}><Pointer name="You" colour={CURSORS.You} /></motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Arms from the shoulders to the bar. They stretch when it goes up. */
function Arms({ bar, tilt, squat, move }: { bar: number; tilt: number; squat: number; move: object }) {
  const lean = Math.sin((tilt * Math.PI) / 180) * 78
  const arm = (side: 1 | -1) => {
    const [x, y, hand, grip] = [320 + side * 34, 214 + squat, 320 + side * 78, bar + side * lean]
    // Folded in front of the body, or straight above the head.
    const elbow = bar > 150 ? `Q${320 + side * 92} ${y + 62}` : `Q${320 + side * 88} ${y - 20}`
    return `M${x} ${y}${elbow} ${hand} ${grip + 5}`
  }
  return (
    <>
      <motion.path initial={false} animate={{ d: `${arm(-1)}${arm(1)}` }} transition={move} stroke={INK} strokeWidth="24" />
      <motion.path initial={false} animate={{ d: `${arm(-1)}${arm(1)}` }} transition={move} stroke="#c98d62" strokeWidth="17.5" />
      {([-1, 1] as const).map((side) => <motion.g key={side} initial={false} animate={{ x: 320 + side * 78, y: bar + side * lean }} transition={move}><rect x="-13" y="-11" width="26" height="22" rx="8" fill="#c98d62" /><path d="M-5 -4v8M3 -4v8" strokeWidth="2" /></motion.g>)}
    </>
  )
}

function Head({ strain, happy }: { strain: number; happy: boolean }) {
  const hard = strain > 0.4
  return (
    <g>
      <path d="M288 146c0 -24 13 -38 32 -38s32 14 32 38c0 27 -13 44 -32 44s-32 -17 -32 -44z" fill={hard ? '#d8835c' : '#c98d62'} style={{ transition: 'fill 0.5s' }} />
      <path d="M287 142c-4 -26 9 -42 34 -42c24 0 36 16 32 42c-3 -9 -7 -14 -12 -18c-13 5 -30 4 -42 -2c-6 5 -10 11 -12 20z" fill="#1d1a21" />
      <path d="M286 137c20 -9 48 -9 68 0v-9c-20 -9 -48 -9 -68 0z" fill="#ffd84d" />
      {hard ? <path d="M302 150l9 4l-9 4M338 150l-9 4l9 4" /> : <path d="M308 153v1.5M332 153v1.5" strokeWidth="6.5" />}
      {happy ? <path d="M308 168c5 9 19 9 24 0z" fill="#fff" />
        : hard ? <><rect x="308" y="166" width="24" height="11" rx="4" fill="#fff" strokeWidth="2.6" /><path d="M308 171.5h24M316 166v11M324 166v11" strokeWidth="1.6" /></>
        : <path d={strain ? 'M312 172h16' : 'M310 169c5 5 15 5 20 0'} />}
      {hard && <path d="M366 128c5 7 7 10 7 13a5.5 5.5 0 0 1 -11 0c0 -3 1 -6 4 -13zM276 152c4 6 6 8 6 11a4.5 4.5 0 0 1 -9 0c0 -3 1 -5 3 -11z" fill="#8fc6ff" strokeWidth="2.2" />}
    </g>
  )
}

/** One end of the bar. A click takes a plate off again. */
function Side({ plates, side, bend, onTake }: { plates: Plate[]; side: 1 | -1; bend: number; onTake: (plate: Plate) => void }) {
  const calm = useCalm()
  const outside = { opacity: 0, x: side * 170 }
  return (
    <>
      <rect x={320 + side * 122 - 5} y={-13} width="10" height="26" rx="4" fill="#dedde5" />
      <AnimatePresence>
        {plates.map((plate, i) => {
          const height = 58 + 20 * Math.log2(plate.rupees / 10)
          // The same plates can hang there twice.
          const nth = plates.slice(0, i).filter((other) => other === plate).length
          const x = 320 + side * (140 + i * 23)
          return (
            <motion.g key={`${plate.name}${nth}`} initial={calm ? false : outside} animate={{ opacity: 1, x: 0 }} exit={calm ? undefined : outside} transition={spring} onClick={() => onTake(plate)} className="cursor-pointer">
              <rect x={x - 10.5} y={bend * 0.55 - height / 2} width="21" height={height} rx="7" fill={plate.colour} />
              <path d={`M${x - 4.5} ${bend * 0.55 - height / 2 + 9}v${height - 18}`} stroke="#fff" strokeOpacity="0.75" strokeWidth="3" />
            </motion.g>
          )
        })}
      </AnimatePresence>
    </>
  )
}
