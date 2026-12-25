import { motion } from 'motion/react'
import { interviewerName, screenOf, type Setup } from './rounds'

// What you will share with the interviewer, as a small picture that plays once.

type Spot = readonly [x: number, y: number]
const at = (delay: number, duration = 0.5) => ({ delay, duration, ease: 'easeInOut' }) as const
const drawn = (delay: number) => ({ initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { ...at(delay, 0.7), opacity: at(delay, 0.01) } })
const appears = (delay: number) => ({ initial: { opacity: 0 }, animate: { opacity: 1 }, transition: at(delay, 0.3) })

/** Widths of the words in each line. */
const LINES = [[46, 70], [18, 58, 34], [30, 44], [30, 82], [14]]
const INDENT = [0, 16, 32, 32, 16]

function Code() {
  return LINES.map((words, row) => {
    let x = 16 + INDENT[row]!
    return words.map((width, i) => {
      const left = x
      x += width + 8
      return <motion.rect key={`${row}${i}`} x={left} y={20 + row * 24} width={width} height={8} rx={4} className={i ? 'fill-faint' : 'fill-muted'} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={at(0.25 * row + 0.12 * i, 0.25)} />
    })
  })
}

/** The app next to the code: a card goes to another column. */
const App = () => (
  <motion.g {...appears(1)}>
    {[214, 296].map((x) => <rect key={x} x={x} y={12} width={70} height={126} rx={10} className="fill-raised" />)}
    {[[222, 20], [222, 86], [304, 20]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width={54} height={26} rx={6} className="fill-line" />)}
    <motion.rect x={222} y={53} width={54} height={26} rx={6} className="fill-note" animate={{ x: 82 }} transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 2.4 }} />
  </motion.g>
)

const Board = ({ yours, theirs }: { yours: string; theirs: string }) => (
  <g fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="text-[13px]">
    <motion.path d="M20 47C52 43 94 49 128 45C131 62 127 82 130 99C92 103 58 97 22 101C18 82 23 65 20 47" className="stroke-ink" {...drawn(0)} />
    <motion.text x={75} y={78} textAnchor="middle" className="fill-ink" {...appears(0.7)}>{yours}</motion.text>
    <motion.path d="M242 26C280 22 322 28 360 24C364 42 359 58 362 76C322 80 282 74 244 78C240 60 245 44 242 26" className="stroke-interviewer" {...drawn(1.5)} />
    <motion.text x={302} y={56} textAnchor="middle" className="fill-interviewer" {...appears(2.2)}>{theirs}</motion.text>
    <motion.path d="M236 54C206 56 172 62 142 72M153 61L141 72L157 76" className="stroke-interviewer" {...drawn(2.7)} />
  </g>
)

/** The interviewer, who points at something. */
const Cursor = ({ name, way }: { name: string; way: Spot[] }) => (
  <motion.g initial={{ x: 320, y: 112 }} animate={{ x: way.map(([x]) => x), y: way.map(([, y]) => y) }} transition={at(1, 2.4)}>
    <path d="M0 0L5 16L8.5 9.5L15 7Z" className="fill-interviewer" />
    <rect x={12} y={15} width={name.length * 7 + 12} height={18} rx={6} className="fill-interviewer" />
    <text x={18} y={28} className="fill-white text-[11px] font-bold">{name}</text>
  </motion.g>
)

const LABELS: Partial<Record<Setup['topic'], [yours: string, theirs: string]>> = {
  'System design': ['Live map', '400 riders'],
  'Low-level design': ['showToast', 'It failed'],
}

export function Glance({ setup }: { setup: Setup }) {
  const labels = LABELS[setup.topic]
  const screen = screenOf(setup.topic)
  return (
    <svg viewBox="0 0 380 150" aria-hidden className="w-full overflow-visible">
      {screen !== 'board' && <motion.rect x={8} y={82} width={screen === 'project' ? 190 : 364} height={20} rx={6} className="fill-interviewer/15" {...appears(3.2)} />}
      {labels ? <Board yours={labels[0]} theirs={labels[1]} /> : <Code />}
      {screen === 'project' && <App />}
      <Cursor name={interviewerName(setup)} way={labels ? [[320, 112], [242, 26], [362, 76], [142, 72]] : [[320, 112], [230, 118], [172, 96]]} />
    </svg>
  )
}
