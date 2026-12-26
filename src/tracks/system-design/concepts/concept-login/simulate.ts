import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** A week in hours. It begins on Monday at nine, when Anna signs in for the first time. */
export const WEEK = 7 * 24
/** Somebody copies her ticket on Tuesday at noon. In the evening she notices it, and presses “Sign out everywhere”. */
export const [STOLEN, OUT] = [27, 33]
const STEP = 0.25
/** She works from Monday to Friday, eight hours a day, and her page asks the server once a minute. */
export const works = (t: number) => t < 5 * 24 && t % 24 < 8
const ASKS = 60
type Settings = { kind: 'session' | 'token'; life: 'quarter' | 'day' | 'month'; renew: boolean }
const HOURS = { quarter: 0.25, day: 24, month: 30 * 24 }

function week({ kind, life, renew }: Settings) {
  const lives = HOURS[life]
  const token = kind === 'token'
  /** Every ticket that she had: from when until when it works, and whether she had to type her password for it. */
  const tickets: { from: number; to: number; typed: boolean }[] = []
  const questions = [0]
  let mayRenew = false
  for (let t = 0; t < WEEK; t += STEP) {
    let asked = 0
    const current = tickets.at(-1)
    if (works(t)) {
      if (!current || t >= current.to) {
        // The renewal ticket lies in a store at the server. So it can be taken back.
        const quietly = token && renew && mayRenew
        tickets.push({ from: t, to: t + lives, typed: !quietly })
        mayRenew = true
        asked++
      }
      // A session is looked up for each request. A token only shows its signature.
      if (!token) asked += ASKS * STEP
    }
    if (t === OUT) {
      mayRenew = false
      // Anna’s own page forgets its ticket. For a session, the server forgets it, too, and so it is worth nothing any more, wherever it is.
      const last = tickets.at(-1)!
      last.to = Math.min(last.to, OUT)
    }
    questions.push(questions.at(-1)! + asked)
  }
  const held = tickets.findLast(({ from }) => from <= STOLEN)!
  const ends = held.from + lives
  const thiefOut = token ? ends : Math.min(ends, OUT)
  return { end: WEEK, tickets, questions, thiefOut, token }
}
type Run = ReturnType<typeof week>
export const signIns = ({ tickets }: Run, t: number) => tickets.filter(({ typed, from }) => typed && from <= t).length
export const thiefIn = ({ thiefOut }: Run, t: number) => Math.max(0, Math.min(t, thiefOut, WEEK) - STOLEN)
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const long = (hours: number) => (hours < 1 ? `${Math.round(hours * 60)} min` : hours < 48 ? `${Math.round(hours)} h` : `${(hours / 24).toFixed(1)} days`)

const it = simulation({
  knobs: {
    kind: { label: 'The ticket', value: 'session', options: { session: 'a number, the server knows the rest', token: 'a signed text, the server remembers nothing' } },
    life: { label: 'It works for', value: 'day', options: { quarter: '15 minutes', day: 'a day', month: '30 days' } },
    renew: { label: 'A second ticket renews a signed text quietly', value: false },
  },
  run: (settings) => week(settings),
  pace: 9,
  clock: (t) => { const hour = 9 + (t % 24); return `${DAYS[Math.min(6, Math.floor((t + 9) / 24))]}, ${Math.floor(hour % 24)}:00` },
  meters: [
    { label: 'The thief was in for', at: thiefIn, show: long, limit: { over: 6.5, what: 'She has signed out everywhere, and the thief is still in.' } },
    { label: 'Anna typed her password', at: signIns, show: (n) => `${n} ${n === 1 ? 'time' : 'times'}`, limit: { over: 10, what: 'So people choose a short password and write it on a note.' } },
    { label: 'Looked up at the server', at: ({ questions }, t) => questions[Math.floor(t / STEP)]!, show: (n) => Math.round(n).toLocaleString('en-US') },
  ],
  goals: {
    stays: {
      task: 'Anna has signed out everywhere, and two days later, the thief is still in.',
      why: 'The server remembers nothing about a signed text. It checks the signature and the date, and both are fine. So it cannot take the ticket back before its time is over.',
      reached: (run, t) => t >= OUT + 48 && t < run.thiefOut,
    },
    tired: {
      task: 'The thief is out after an hour at most. For that, Anna types her password more than fifty times in this week.',
      why: 'A short life limits every theft. But somebody has to get a new ticket each time, and if that is Anna, she will hate your site.',
      reached: (run, t) => t >= STOLEN + 1 && t >= run.thiefOut && thiefIn(run, t) <= 1 && signIns(run, t) > 50,
    },
    right: {
      task: 'When Anna presses the button, the thief is out within 15 minutes. And she types her password only twice, once before and once after.',
      why: 'There are two good ways. The server looks up a session with each request, so it ends at once. Or a signed text lives for a few minutes, and a second ticket renews it, which the server can take back.',
      reached: (run, t) => t === run.end && run.thiefOut <= OUT + 0.25 && signIns(run, t) <= 2,
    },
  },
  moments: () => [{ at: STOLEN, name: 'somebody copies the ticket' }, { at: OUT, name: '“Sign out everywhere”' }],
  model: 'The thief has only the ticket that travels with each request. If the second one is stolen as well, the server has to notice that it is used twice.',
})
export default it
export type Props = StageProps<typeof it>
