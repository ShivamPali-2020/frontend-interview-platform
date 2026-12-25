/** A part of the answer. It can end in the middle of a word. The pieces are numbered: 1, 2, 3, … */
export type Piece = { n: number; text: string }

/** The page changes at most once in so many milliseconds. */
export const EVERY = 100
/** The time until the next try, in milliseconds. */
export const WAIT = 1000

// A model that has only one answer, and a server that keeps every piece of it.
const ANSWER = `**In short:** ask for your deposit in writing, and set a date. Most of these stories end with one good letter.

Start with your contract. Look for the word “deposit”, and note three things: **how much** you have paid, **when** you get it back, and what the landlord may take from it.

Then look at your papers from the day you moved in. A list of what was broken on that day is worth more than any discussion. If there is no list, old photos help. Look at the date in the photo, not at the date of the file.

The landlord can only ask for **damage**, not for age. A wall that looks used after five years is five years old. A hole in a door is a hole in a door. Ask for a list with a price for every point, and for the bills.

Now write the letter. Say when you moved out, and who took the keys. Name the amount, and the part of the contract. Write: “Please pay the money back by the **first of next month**.” A clear date helps both sides.

Stay friendly. The person who opens the letter is often not the one who decided. Do not write about last winter and the heating. One letter, one topic.

Send it in a way that you can prove, and **keep a copy**. A photo of the letter is enough. Write down the day.

If somebody calls you, be kind, and ask for the same in writing. After the call, send two sentences: “You said that the money will come on Friday. Thank you.”

If the date passes, do not wait for a second one. Bring everything to our office: the contract, the list, the photos and the copy. We look at it together, and we **write the next letter with you**.

And one more thing: do not stop paying the rent because of the deposit, even if somebody tells you to. These are two different topics.`
const pieces = ANSWER.match(/[^]{1,7}/g)!

const pause = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason) }, { once: true })
  })

/**
 * Reads the answer while it is written. `after` leaves out the pieces that you already have.
 * It throws when the connection breaks, and also when `signal` is aborted.
 */
export async function* read(question: string, { signal, after = 0 }: { signal: AbortSignal; after?: number }): AsyncGenerator<Piece> {
  let n = after
  console.log(after ? `it goes on after piece ${after}` : `the model thinks about “${question}”`)
  try {
    await pause(700, signal)
    while (n < pieces.length) {
      await pause(12, signal)
      if (Math.random() < 0.002) throw new Error('The connection broke.')
      yield { n: n + 1, text: pieces[n]! }
      n++
    }
  } finally {
    console.log(`you pay for ${n} of ${pieces.length} pieces`)
  }
}
