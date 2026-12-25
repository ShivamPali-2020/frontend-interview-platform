import type { Picture } from '@/design/Diagram'

/** The picture as somebody draws it: one box after the other, each with its arrows to what is already there. The whiteboard reads these lines. */
export function strokesOf({ boxes, wires, notes = [] }: Picture) {
  // Wider than in the lesson, because the letters are larger there, and to the right of its tools.
  const at = ({ x, y }: { x: number; y: number }) => `at ${Math.round(260 + x * 1.7)},${Math.round(110 + y * 1.45)}`
  const nameOf = (id: string) => JSON.stringify(boxes.find((box) => box.id === id)!.label)
  return [
    ...boxes.flatMap((box, i) => {
      const there = boxes.slice(0, i + 1).map(({ id }) => id)
      const arrows = wires.filter(([from, to]) => [from, to].includes(box.id) && there.includes(from) && there.includes(to))
      return [`box ${nameOf(box.id)} ${at(box)}`, ...arrows.map(([from, to, what]) => `arrow ${nameOf(from)} -> ${nameOf(to)}${what ? ` ${JSON.stringify(what)}` : ''}`)]
    }),
    ...notes.map((note) => `text ${JSON.stringify(note.text)} ${at(note)}`),
  ].join('\n')
}

/** All words of a picture, one thing in each line. */
export const wordsOf = ({ boxes, wires, notes = [] }: Picture) => [...boxes.map((box) => box.label), ...wires.map(([, , what = '']) => what), ...notes.map((note) => note.text)].join('\n')

/** Your drawing is saved like the code in an editor, under this name. */
export const boardKey = (slug: string) => `board-${slug}`

/** Whether something on the board answers a question of the checklist. */
export const answers = (words: string, board: string) => new RegExp(words, 'i').test(board)
