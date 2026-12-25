import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types'

// The whiteboard as text. It costs little, and every AI can read and write it.

export type Drawn = ExcalidrawElement
type Box = Pick<Drawn, 'x' | 'y' | 'width' | 'height'>

const KINDS: Partial<Record<Drawn['type'], string>> = { rectangle: 'box', ellipse: 'circle', freedraw: 'sketch' }
const { round } = Math
/** The first letters are enough to tell a few dozen things apart. Without dashes, because those look like arrows. */
const idOf = (id: string) => id.replace(/[^a-z\d]/gi, '').slice(0, 4)
const isLabel = (e: Drawn) => e.type === 'text' && e.containerId !== null

/** One line for each thing. The interviewer reads the board like this. */
export function describe(elements: readonly Drawn[]) {
  const labels = new Map(elements.flatMap((e) => (e.type === 'text' && e.containerId ? [[e.containerId, e.originalText] as const] : [])))
  const things = elements.filter((e) => !e.isDeleted && !isLabel(e))
  // The smallest one first, because boxes can lie in larger ones.
  const targets = things.filter((e) => !['arrow', 'line', 'freedraw', 'frame'].includes(e.type)).toSorted((a, b) => a.width * a.height - b.width * b.height)
  /** A line that stops close to a thing means it, also if it does not touch. */
  const nextTo = (x: number, y: number) => targets.find((e) => x > e.x - 30 && x < e.x + e.width + 30 && y > e.y - 30 && y < e.y + e.height + 30)?.id
  return things
    .map((e) => {
      const label = e.type === 'text' ? e.originalText : 'name' in e ? e.name : labels.get(e.id)
      const text = label ? ` ${JSON.stringify(label)}` : ''
      const yours = e.customData?.yours ? ' (yours)' : ''
      if (e.type !== 'arrow' && e.type !== 'line') return `${idOf(e.id)} ${KINDS[e.type] ?? e.type}${text} at ${round(e.x)},${round(e.y)} size ${round(e.width)}x${round(e.height)}${yours}`
      const ends = ([[e.startBinding, e.points[0]], [e.endBinding, e.points.at(-1)]] as const).map(([binding, [x, y] = [0, 0]]) => ({ x: e.x + x, y: e.y + y, id: binding?.elementId ?? nextTo(e.x + x, e.y + y) }))
      const within = ends[0]!.id === ends[1]!.id
      const [from, to] = ends.map(({ x, y, id }) => (id && !within ? idOf(id) : `${round(x)},${round(y)}`))
      const line = `${e.startArrowhead ? '<' : ''}-${e.endArrowhead ? '>' : e.startArrowhead ? '' : '-'}`
      return `${idOf(e.id)} ${e.type} ${from} ${line} ${to}${text}${yours}`
    })
    .join('\n')
}

export type Mark =
  | { kind: 'box' | 'circle' | 'diamond' | 'text'; text: string; x: number; y: number }
  | { kind: 'arrow'; from: string; to: string; text: string }
  | { kind: 'point'; to: string }

const QUOTED = String.raw`"(?:[^"\\]|\\.)*"`
const SHAPE = new RegExp(String.raw`(?:^|\s)(box|circle|diamond|text)\s+(${QUOTED})\s+at\s+(-?\d+)\s*,\s*(-?\d+)`)
const ARROW = new RegExp(String.raw`(?:^|\s)arrow\s+(${QUOTED}|\S+)\s*->\s*(${QUOTED}|\S+)(?:\s+(${QUOTED}))?`)
const POINT = new RegExp(String.raw`(?:^|\s)point\s+(?:to\s+|at\s+)?(${QUOTED}|\S+)`)

function unquote(text: string) {
  try {
    return String(JSON.parse(text))
  } catch {
    return text.replace(/^"|"$/g, '')
  }
}

/** What the interviewer wants to draw. A line that makes no sense is left out. */
export const marksOf = (text: string) =>
  text.split('\n').flatMap((line): Mark[] => {
    const [, kind, label, x, y] = SHAPE.exec(line) ?? []
    if (label) return [{ kind: kind as 'box', text: unquote(label), x: Number(x), y: Number(y) }]
    const [, from, to, name = ''] = ARROW.exec(line) ?? []
    if (from && to) return [{ kind: 'arrow', from: unquote(from), to: unquote(to), text: name && unquote(name) }]
    const [, target] = POINT.exec(line) ?? []
    return target ? [{ kind: 'point', to: unquote(target) }] : []
  })

/** A thing on the board, by its id or its text. The beginning of the text will do. */
export function find(name: string, elements: readonly Drawn[]) {
  const begins = elements.filter((e) => e.type === 'text' && e.originalText.toLowerCase().startsWith(name.toLowerCase()))
  const text = begins.find((e) => e.type === 'text' && e.originalText.length === name.length) ?? begins.at(-1)
  return elements.find((e) => idOf(e.id) === name) ?? elements.find((e) => e.id === (text?.type === 'text' && text.containerId)) ?? text
}

export function sizeOf(text: string) {
  const lines = text.split('\n')
  return { width: Math.max(120, 10 * Math.max(...lines.map((line) => line.length)) + 40), height: 25 * lines.length + 45 }
}

/** The first free place at this spot or below it. Inside of something larger is free, too. */
export function freePlace(box: Box, elements: readonly Drawn[]): Box {
  const hit = elements.find(
    (e) =>
      !['arrow', 'line', 'frame'].includes(e.type) &&
      e.x < box.x + box.width && box.x < e.x + e.width && e.y < box.y + box.height && box.y < e.y + e.height &&
      !(e.x <= box.x && e.y <= box.y && e.x + e.width >= box.x + box.width && e.y + e.height >= box.y + box.height),
  )
  return hit ? freePlace({ ...box, y: hit.y + hit.height + 40 }, elements) : box
}

export const middleOf = ({ x, y, width, height }: Box) => ({ x: x + width / 2, y: y + height / 2 })

/** An arrow from the edge of one thing to the edge of another. */
export function between(a: Box, b: Box) {
  const from = middleOf(a)
  const to = middleOf(b)
  const [dx, dy] = [to.x - from.x, to.y - from.y]
  // The part of the way that lies inside of a thing, with a small gap.
  const inside = ({ width, height }: Box) => Math.min(Math.abs((width / 2 + 8) / dx), Math.abs((height / 2 + 8) / dy))
  const start = inside(a)
  const length = 1 - inside(b) - start
  return { x: from.x + dx * start, y: from.y + dy * start, end: [dx * length, dy * length] as const }
}
