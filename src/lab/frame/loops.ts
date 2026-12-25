import { parse } from 'sucrase/dist/esm/parser'
import { TokenType as tt } from 'sucrase/dist/esm/parser/tokenizer/types'

// A loop without an end would freeze the frame. Chrome then puts the next frame into the same frozen process,
// and other browsers freeze the whole page. So every loop asks `tick` in each round whether it may go on.

const LIMIT_MS = 2500
/** Once a loop was stopped, the same code gets only this much, so that nine checks do not take nine times as long. */
const AFTERWARDS_MS = 50
const OPEN = new Set([tt.parenL, tt.bracketL, tt.braceL, tt.braceBarL, tt.dollarBraceL])
const CLOSE = new Set([tt.parenR, tt.bracketR, tt.braceR, tt.braceBarR])

/** Puts `tick()` into every loop. `code` is plain JavaScript, and its lines stay where they are. */
export function guardLoops(code: string, tick: string) {
  limit = LIMIT_MS
  const { tokens } = parse(code, false, false, false)
  const inserts: { at: number; text: string }[] = []

  tokens.forEach(({ type }, i) => {
    // The end of `do … while ()` is a `while` as well.
    if (type !== tt._while && type !== tt._for) return
    const open = tokens.findIndex((token, j) => j > i && token.type === tt.parenL)
    const semicolons: number[] = []
    let depth = 0
    let at = open
    do {
      const token = tokens[at]!
      if (OPEN.has(token.type)) depth++
      if (CLOSE.has(token.type)) depth--
      if (token.type === tt.semi && depth === 1) semicolons.push(at)
      at++
    } while (depth)

    if (type === tt._while) inserts.push({ at: tokens[open]!.end, text: `${tick}(),` })
    else if (semicolons.length) {
      const [first, second] = semicolons as [number, number]
      inserts.push({ at: tokens[first]!.end, text: second === first + 1 ? `${tick}()` : `${tick}(),` })
    } else if (tokens[at]!.type === tt.braceL) inserts.push({ at: tokens[at]!.end, text: `${tick}();` })
  })
  return inserts.toSorted((a, b) => b.at - a.at).reduce((text, insert) => text.slice(0, insert.at) + insert.text + text.slice(insert.at), code)
}

// The tests of an exercise may replace the clock. This one is ours.
const later = globalThis.setTimeout
let limit = LIMIT_MS
let started: number | undefined
let rounds = 0

/** Throws when loops have kept the page busy for too long. Every new task starts from zero. */
export function tick() {
  if (started === undefined) {
    started = performance.now()
    later(() => (started = undefined))
  }
  if (++rounds % 64 || performance.now() - started < limit) return true
  limit = AFTERWARDS_MS
  throw new Error('Stopped: a loop kept the page busy for more than 2 seconds. Does it ever end?')
}
