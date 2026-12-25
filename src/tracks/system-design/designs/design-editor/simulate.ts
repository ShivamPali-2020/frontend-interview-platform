import { simulation, type StageProps } from '@/kinds/designs/simulation'

const HEADLINE = 'Rain stops play'
/** Where each of them stands, what they take away there, and what they write. */
export const PEOPLE = [
  { name: 'Meera', colour: 'pink', before: 'Rain', takes: 0, writes: 'Heavy ' },
  { name: 'Kabir', colour: 'yellow', before: '', takes: 0, writes: ' in Pune' },
  { name: 'Zoya', colour: 'blue', before: 'play', takes: 0, writes: 'cup ' },
  { name: 'Ravi', colour: 'green', before: 'stops', takes: 5, writes: 'ends' },
] as const
/** What a message needs besides its text, in bytes. */
const ENVELOPE = 40

type Settings = { people: number; speed: number; delay: number; send: 'text' | 'position' | 'name' }
/** `by` is the number of the person, or -1 for the old headline. `n` is larger than every number that this person knew. */
export type Letter = { char: string; by: number; n: number; removed?: boolean }
type Screen = { letters: Letter[]; cursor: number }
type Message =
  | { type: 'text'; letters: Letter[] }
  | { type: 'position'; at: number; letter?: Letter }
  | { type: 'name'; after?: Letter; letter?: Letter; removes?: Letter }
/** What stands on the screen of one person from now on. */
export type Look = { at: number; who: number; letters: Letter[]; cursor: number }
type Sent = { at: number; from: number; bytes: number }

const isSame = (a?: Letter, b?: Letter) => a?.by === b?.by && a?.n === b?.n
const place = (letters: Letter[], letter?: Letter) => letters.findIndex((other) => isSame(other, letter))

function hear(screen: Screen, message: Message) {
  const { letters } = screen
  if (message.type === 'text') {
    screen.letters = message.letters.map((letter) => ({ ...letter }))
    screen.cursor = Math.min(screen.cursor, screen.letters.length)
  } else if (message.type === 'position') {
    const at = Math.min(message.at, letters.length)
    if (message.letter) letters.splice(at, 0, { ...message.letter })
    else letters.splice(at, 1)
    if (at < screen.cursor) screen.cursor += message.letter ? 1 : -1
  } else if (message.letter) {
    const { letter } = message
    let at = place(letters, message.after) + 1
    // Of several letters after the same one, the later one stands first, on every screen.
    while (letters[at] && (letters[at]!.n > letter.n || (letters[at]!.n === letter.n && letters[at]!.by > letter.by))) at++
    letters.splice(at, 0, { ...letter })
    if (at < screen.cursor) screen.cursor++
  } else letters[place(letters, message.removes)]!.removed = true
}

function evening({ people, speed, delay, send }: Settings) {
  const old = [...HEADLINE].map((char, i): Letter => ({ char, by: -1, n: i + 1 }))
  const screens = PEOPLE.slice(0, people).map(({ before }): Screen => ({ letters: old.map((letter) => ({ ...letter })), cursor: before ? HEADLINE.indexOf(before) : HEADLINE.length }))
  const looks: Look[] = []
  const sent: Sent[] = []
  const typed: { at: number; letter: Letter }[] = []

  // Somebody hits a key, or a message arrives.
  const events: { at: number; who: number; char?: string; message?: Message }[] = PEOPLE.slice(0, people).flatMap(({ takes, writes }, who) =>
    [...'⌫'.repeat(takes), ...writes].map((char, i) => ({ at: 0.4 + who * 0.13 + i / speed, who, char })))
  const lastKey = Math.max(...events.map(({ at }) => at))
  while (events.length) {
    events.sort((a, b) => a.at - b.at || a.who - b.who)
    const { at, who, char, message } = events.shift()!
    const screen = screens[who]!
    if (message) hear(screen, message)
    else {
      const { letters, cursor } = screen
      let next: Message
      if (char === '⌫') {
        // In a text that the others have changed, there may be nothing left to take away.
        while (letters[screen.cursor]?.removed) screen.cursor++
        const removes = letters[screen.cursor]
        next = send === 'name' ? { type: 'name', removes } : { type: 'position', at: cursor }
        if (removes && send === 'name') removes.removed = true
        else letters.splice(cursor, 1)
      } else {
        const letter: Letter = { char: char!, by: who, n: Math.max(...letters.map(({ n }) => n)) + 1 }
        const after = letters[cursor - 1]
        next = send === 'name' ? { type: 'name', after: after && { ...after }, letter } : { type: 'position', at: cursor, letter }
        letters.splice(cursor, 0, letter)
        screen.cursor++
        typed.push({ at, letter })
      }
      if (send === 'text') next = { type: 'text', letters: letters.map((letter) => ({ ...letter })) }
      for (let other = 0; other < people; other++) if (other !== who) events.push({ at: at + delay / 1000, who: other, message: next })
      sent.push({ at, from: who, bytes: (people - 1) * (ENVELOPE + (send === 'text' ? letters.length : 1)) })
    }
    looks.push({ at, who, cursor: screen.cursor, letters: screen.letters.map((letter) => ({ ...letter })) })
  }
  const quiet = lastKey + (people > 1 ? delay / 1000 : 0)
  return { people, delay: delay / 1000, start: { letters: old, cursors: PEOPLE.map(({ before }) => (before ? HEADLINE.indexOf(before) : HEADLINE.length)) }, looks, sent, typed, lastKey, quiet, end: quiet + 1 }
}

type Run = ReturnType<typeof evening>
/** What one person sees at this moment. */
export function lookOf({ start, looks }: Run, who: number, t: number) {
  return looks.findLast((look) => look.who === who && look.at <= t) ?? { letters: start.letters, cursor: start.cursors[who]! }
}
export const textOf = (letters: Letter[]) => letters.filter(({ removed }) => !removed).map(({ char }) => char).join('')
export const differentTexts = (run: Run, t: number) => new Set(Array.from({ length: run.people }, (_, who) => textOf(lookOf(run, who, t).letters))).size
/** Typed, and not on the screen of the person who has typed it any more. */
export const goneAt = (run: Run, t: number) => run.typed.filter(({ at, letter }) => at <= t && !lookOf(run, letter.by, t).letters.some((other) => isSame(other, letter))).length

const it = simulation({
  knobs: {
    people: { label: 'People in the headline', value: 1, from: 1, to: 4 },
    speed: { label: 'Each of them types', value: 4, from: 1, to: 8, show: (n) => (n === 1 ? '1 letter a second' : `${n} letters a second`) },
    delay: { label: 'From desk to desk', value: 300, from: 100, to: 2000, step: 100, show: (n) => `${n} ms` },
    send: { label: 'A message says', value: 'text', options: { text: 'the whole headline', position: 'a letter and its position', name: 'a letter, and the one before it' } },
  },
  run: (settings) => evening(settings),
  pace: 0.6,
  clock: (t) => `${t.toFixed(1)} s`,
  meters: [
    { label: 'Typed, and gone again', at: goneAt, show: (n) => (n === 1 ? '1 letter' : `${n} letters`), limit: { over: 0, what: 'It disappears while somebody looks at it.' } },
    { label: 'Different headlines at this moment', at: differentTexts, show: String },
    { label: 'Sent so far', at: (run, t) => run.sent.filter(({ at }) => at <= t).reduce((sum, { bytes }) => sum + bytes, 0) / 1000, show: (n) => `${n.toFixed(1)} kB` },
  ],
  goals: {
    lost: {
      task: 'Everybody sends the whole headline. In the end, letters are gone that somebody has typed.',
      why: 'Each message said: “This is the headline now.” But whoever sent it had not seen the letters of the others yet. So it erased them.',
      reached: (run, t, { send }) => send === 'text' && t >= run.quiet && goneAt(run, t) > 0,
    },
    different: {
      task: 'No letter is gone, and everything has arrived. Still the screens show different headlines.',
      why: '“Position 15” is another place for everybody who already has the letters of somebody else. So the same message does something different on each screen.',
      reached: (run, t) => t >= run.quiet && goneAt(run, t) === 0 && differentTexts(run, t) > 1,
    },
    same: {
      task: 'Four people, and one second or more from desk to desk. In the end, all of them see the same headline, and no letter is missing.',
      why: 'Every letter has a name that never changes, and a message says after which one the new letter stands. So it does not matter any more what has arrived before.',
      reached: (run, t, { people, delay }) => people === 4 && delay >= 1000 && t >= run.quiet && goneAt(run, t) === 0 && differentTexts(run, t) === 1,
    },
  },
  moments: ({ lastKey, quiet, end, people }) => [{ at: lastKey, name: 'the last key' }, { at: quiet, name: 'everything has arrived' }].filter(({ at }, i) => at < end && (!i || people > 1)),
  model: 'Up to four people with one plan each, and every message needs the same time. The numbers of bytes are rough. In real life, the messages of different people also arrive in another order.',
})
export default it
export type Props = StageProps<typeof it>
