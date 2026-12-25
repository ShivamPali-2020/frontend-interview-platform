import { PIECE, type Piece } from './stream'

/** A pretend `<video>`. It plays the pieces in the order in which you add them. If none is left, the picture stands still. */
export function createPlayer() {
  const pieces: Piece[] = []
  const listeners = new Set<() => void>()
  const tell = () => listeners.forEach((listener) => listener())
  let time = 0
  let timer: ReturnType<typeof setInterval>

  function tick() {
    const next = Math.min(time + 0.05, pieces.length * PIECE)
    if (next === time) return
    time = next
    tell()
  }

  return {
    add(piece: Piece) {
      pieces.push(piece)
      tell()
    },
    /** So many seconds are loaded, and not played yet. */
    stored: () => pieces.length * PIECE - time,
    /** The second of the match that one can see. */
    time: () => time,
    /** The size of the picture that one can see. Before the first piece, there is none. */
    lines: () => pieces[Math.min(Math.floor(time / PIECE), pieces.length - 1)]?.lines,
    /** Calls you whenever one of the three has changed. */
    subscribe(listener: () => void) {
      if (!listeners.size) timer = setInterval(tick, 50)
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (!listeners.size) clearInterval(timer)
      }
    },
  }
}
export type Player = ReturnType<typeof createPlayer>
