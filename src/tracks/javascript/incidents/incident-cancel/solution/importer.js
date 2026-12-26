import { check } from './school.js'

/** How long to work without a pause, in milliseconds. Long enough to get something done, and too short for anybody to notice. */
const BUDGET = 40

/** The browser gets its turn: it handles clicks, and draws. A promise alone would not be enough, because `await` never lets it. */
const pause = () => new Promise((resolve) => setTimeout(resolve))

/** Checks every row of a file. `onProgress` hears how many are done, and `signal` ends it. */
export async function importRows(rows, onProgress, signal) {
  const pupils = []
  let since = performance.now()
  for (const row of rows) {
    pupils.push(await check(row))
    if (performance.now() - since < BUDGET) continue
    onProgress(pupils.length)
    await pause()
    signal.throwIfAborted()
    since = performance.now()
  }
  return pupils
}
