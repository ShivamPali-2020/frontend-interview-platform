import { motion } from 'motion/react'
import { useId, useRef, useState, type PointerEvent } from 'react'
import type { Colour } from '@/lib/registry'
import { useCalm } from './look'

export type Box = { id: string; label: string; x: number; y: number; w?: number; colour?: Colour }
/** `what` travels from one box to the other. */
export type Wire = [from: string, to: string, what?: string]
/** A design as plain data. `label` describes it for somebody who cannot see it. */
export type Picture = { boxes: Box[]; wires: Wire[]; width: number; height: number; label: string; notes?: { text: string; x: number; y: number }[] }

const HEIGHT = 58
const widthOf = ({ label, w }: Box) => w ?? Math.max(110, label.length * 9.4 + 34)

/** Goes from side to side, whichever way the boxes stand. */
function route(a: Box, b: Box) {
  const [ax, ay, bx, by] = [a.x + widthOf(a) / 2, a.y + HEIGHT / 2, b.x + widthOf(b) / 2, b.y + HEIGHT / 2]
  if (Math.abs(bx - ax) / (widthOf(a) + widthOf(b)) > Math.abs(by - ay) / (HEIGHT * 2.4)) {
    const side = Math.sign(bx - ax) || 1
    const [x1, x2] = [ax + (side * widthOf(a)) / 2, bx - (side * widthOf(b)) / 2]
    const middle = { x: (x1 + x2) / 2, y: (ay + by) / 2 }
    return { d: `M${x1} ${ay}C${middle.x} ${ay} ${middle.x} ${by} ${x2} ${by}`, middle }
  }
  const side = Math.sign(by - ay) || 1
  const [y1, y2] = [ay + (side * HEIGHT) / 2, by - (side * HEIGHT) / 2]
  const middle = { x: (ax + bx) / 2, y: (y1 + y2) / 2 }
  return { d: `M${ax} ${y1}C${ax} ${middle.y} ${bx} ${middle.y} ${bx} ${y2}`, middle }
}

/** A design that draws itself. Requests travel along the lines, and you can drag every box. */
export function Diagram({ boxes: initial, wires, width, height, label, notes = [], className = '' }: Picture & { className?: string }) {
  const [boxes, setBoxes] = useState(initial)
  const held = useRef<{ id: string; dx: number; dy: number }>(undefined)
  const svg = useRef<SVGSVGElement>(null)
  const prefix = useId()
  const calm = useCalm()
  const boxOf = (id: string) => boxes.find((box) => box.id === id)!

  function point(event: PointerEvent) {
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
    return { x, y }
  }
  function take(event: PointerEvent, box: Box) {
    const { x, y } = point(event)
    held.current = { id: box.id, dx: x - box.x, dy: y - box.y }
    event.currentTarget.setPointerCapture(event.pointerId)
    // The box that you hold is on top.
    setBoxes((all) => [...all.filter((b) => b.id !== box.id), box])
  }
  function move(event: PointerEvent) {
    const { id, dx, dy } = held.current ?? {}
    if (!id) return
    const { x, y } = point(event)
    const inside = (value: number, size: number) => Math.max(0, Math.min(size, value))
    setBoxes((all) => all.map((box) => (box.id === id ? { ...box, x: inside(x - dx!, width - widthOf(box)), y: inside(y - dy!, height - HEIGHT) } : box)))
  }

  return (
    <svg ref={svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className={`w-full overflow-visible select-none ${className}`}>
      {wires.map(([from, to, what], i) => {
        const id = `${prefix}${from}-${to}`
        const { d, middle } = route(boxOf(from), boxOf(to))
        return (
          <g key={id}>
            <motion.path id={id} d={d} fill="none" className="stroke-edge" strokeWidth="2.5" initial={calm ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3 + i * 0.12, duration: 0.7 }} />
            {!calm && [0, 1.1].map((wait) => (
              <circle key={wait} r="6" fill="#e0457b" opacity="0">
                <animateMotion dur="2.2s" begin={`${1.2 + wait + i * 0.15}s`} repeatCount="indefinite"><mpath href={`#${id}`} /></animateMotion>
                <set attributeName="opacity" to="1" begin={`${1.2 + wait + i * 0.15}s`} />
              </circle>
            ))}
            {what && <motion.text x={middle.x} y={middle.y + 5} textAnchor="middle" className="fill-muted stroke-panel text-[14px] font-semibold [paint-order:stroke]" strokeWidth="7" strokeLinejoin="round" initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.12 }}>{what}</motion.text>}
          </g>
        )
      })}
      {boxes.map((box) => (
        <motion.g key={box.id} data-note={box.colour} onPointerDown={(e) => take(e, box)} onPointerMove={move} onPointerUp={() => (held.current = undefined)} className="cursor-grab touch-none active:cursor-grabbing" initial={calm ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: initial.findIndex((b) => b.id === box.id) * 0.09, type: 'spring', stiffness: 300, damping: 20 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <rect x={box.x} y={box.y} width={widthOf(box)} height={HEIGHT} rx="13" className={`stroke-edge ${box.colour ? 'fill-note' : 'fill-panel'}`} strokeWidth="2.5" />
          <text x={box.x + widthOf(box) / 2} y={box.y + HEIGHT / 2 + 6} textAnchor="middle" className={`text-[17px] font-semibold ${box.colour ? 'fill-pen' : 'fill-ink'}`}>{box.label}</text>
        </motion.g>
      ))}
      {notes.map(({ text, x, y }, i) => (
        <motion.text key={text} x={x} y={y} className="hand pointer-events-none fill-accent text-[25px]" initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 + i * 0.4 }}>{text}</motion.text>
      ))}
    </svg>
  )
}
