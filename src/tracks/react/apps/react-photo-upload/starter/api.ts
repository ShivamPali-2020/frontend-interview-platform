/** Larger photos are not accepted. */
export const MOST_BYTES = 10_000_000

let count = 0

/** Sends one photo. Slow, like a phone in the mountains, and every fifth one fails. */
export async function upload(file: File, onProgress: (share: number) => void, signal: AbortSignal): Promise<{ id: string }> {
  const number = ++count
  const steps = 8 + Math.random() * 12
  for (let step = 1; step <= steps; step++) {
    await new Promise((resolve) => setTimeout(resolve, 200))
    signal.throwIfAborted()
    if (number % 5 === 0 && step > steps / 2) throw new Error(`${file.name}: the connection is gone`)
    onProgress(step / steps)
  }
  return { id: `photo-${number}` }
}

/** The end of the report. The first photo is the one that everybody sees. */
export async function sendReport(ids: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  console.log('Report with', ids)
}
