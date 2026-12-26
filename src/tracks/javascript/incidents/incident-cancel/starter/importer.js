import { check } from './school.js'

/** Checks every row of a file. `onProgress` hears how many are done, and `signal` ends it. */
export async function importRows(rows, onProgress, signal) {
  const pupils = []
  for (const row of rows) {
    // So that "Cancel" works.
    signal.throwIfAborted()
    pupils.push(await check(row))
    onProgress(pupils.length)
  }
  return pupils
}
