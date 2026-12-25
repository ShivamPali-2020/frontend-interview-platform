import { luck, simulation, type StageProps } from '@/kinds/designs/simulation'

export const MESSAGES = [
  { text: 'Good morning', at: 1 },
  { text: 'Stop the old medicine', at: 3 },
  { text: 'Take the new one at 8', at: 4.5 },
  { text: 'With food', at: 6 },
  { text: 'How do you feel?', at: 11 },
]
/** All times are in seconds. */
export const TUNNEL = 2.5
const [AGAIN, ASK, LIMIT] = [2.5, 5, 90]

type Settings = { loss: number; delay: number; tunnel: number; line: 'ask' | 'open'; retry: boolean; numbers: boolean }
type Place = 'doctor' | 'server' | 'patient'
export type Trip = { from: Place; to: Place; what: string; at: number; arrives: number; lost: boolean }
type Entry = { nth: number; at: number }

function talk({ loss, delay, tunnel, line, retry, numbers }: Settings) {
  const chance = luck(11)
  const trips: Trip[] = []
  const server: (Entry & { given?: boolean })[] = []
  const patient: Entry[] = []
  /** When the doctor hears that a message is at the server, and that it is at the patient. */
  const saved: number[] = []
  const delivered: number[] = []

  // Whatever happens, happens in the order of time.
  const plan: { at: number; go: (at: number) => void }[] = []
  const later = (at: number, go: (at: number) => void) => void plan.push({ at, go })

  const isAway = (at: number) => at >= TUNNEL && at < TUNNEL + tunnel
  function travel(from: Place, to: Place, what: string, at: number, arrive: (at: number) => void) {
    const arrives = at + (delay / 1000) * (0.8 + 0.4 * chance())
    const gone = chance() < loss / 100
    const lost = gone || ((from === 'patient' || to === 'patient') && (isAway(at) || isAway(arrives)))
    trips.push({ from, to, what, at, arrives, lost })
    if (!lost) later(arrives, arrive)
    return !lost
  }

  function send(nth: number, at: number) {
    if (saved[nth] !== undefined) return
    travel('doctor', 'server', String(nth + 1), at, (at) => {
      if (!numbers || !server.some((entry) => entry.nth === nth)) {
        const entry = { nth, at }
        server.push(entry)
        if (line === 'open') push(entry, at)
      }
      if (retry) travel('server', 'doctor', '✓', at, (at) => (saved[nth] ??= at))
    })
    if (retry) later(at + AGAIN, (at) => send(nth, at))
  }
  function push(entry: (typeof server)[number], at: number) {
    if (entry.given) return
    travel('server', 'patient', String(entry.nth + 1), at, (at) => receive([entry], at))
    if (retry) later(at + AGAIN, (at) => push(entry, at))
  }
  function receive(entries: typeof server, at: number) {
    for (const { nth } of entries) if (!numbers || !patient.some((entry) => entry.nth === nth)) patient.push({ nth, at })
    if (!retry || !entries.length) return
    travel('patient', 'server', '✓', at, (at) => {
      for (const entry of entries) entry.given = true
      tell(entries, at)
    })
  }
  function tell(entries: typeof server, at: number) {
    const arrives = travel('server', 'doctor', '✓✓', at, (at) => entries.forEach(({ nth }) => (delivered[nth] ??= at)))
    if (!arrives) later(at + AGAIN, (at) => tell(entries, at))
  }
  function ask(at: number) {
    travel('patient', 'server', 'news?', at, (at) => {
      const fresh = server.filter((entry) => !entry.given)
      // Without a confirmation, the server believes that everything has arrived.
      if (!retry) for (const entry of fresh) entry.given = true
      travel('server', 'patient', fresh.length ? fresh.map(({ nth }) => nth + 1).join() : 'no', at, (at) => receive(fresh, at))
    })
    // The model ends when there is nothing left to ask for.
    if (at < 20 || (retry && server.some((entry) => !entry.given))) later(at + ASK, ask)
  }

  MESSAGES.forEach(({ at }, nth) => later(at, (at) => send(nth, at)))
  if (line === 'ask') later(0.5, ask)
  while (plan.length) {
    const next = plan.reduce((a, b) => (b.at < a.at ? b : a))
    plan.splice(plan.indexOf(next), 1)
    if (next.at < LIMIT) next.go(next.at)
  }
  return { trips, server, patient, saved, delivered, end: Math.max(...trips.map(({ arrives }) => arrives), TUNNEL + tunnel) + 1.5 }
}

type Run = ReturnType<typeof talk> & { numbers: boolean }
/** What the patient reads, from top to bottom. */
export const readBy = ({ patient, numbers }: Run, t: number) => {
  const there = patient.filter(({ at }) => at <= t)
  return numbers ? there.toSorted((a, b) => a.nth - b.nth) : there
}
const sentBy = (t: number) => MESSAGES.filter(({ at }) => at <= t).length
const missing = (run: Run, t: number) => sentBy(t) - new Set(readBy(run, t).map(({ nth }) => nth)).size
const doubles = (run: Run, t: number) => readBy(run, t).length - new Set(readBy(run, t).map(({ nth }) => nth)).size
/** Messages that stand below one that was written later. */
const misplaced = (run: Run, t: number) => readBy(run, t).filter(({ nth }, i, all) => all.slice(0, i).some((before) => before.nth > nth)).length

const it = simulation({
  knobs: {
    loss: { label: 'On the way, messages get lost', value: 0, from: 0, to: 60, step: 10, show: (n) => (n ? `${n} of 100` : 'never') },
    delay: { label: 'One way takes', value: 400, from: 100, to: 1500, step: 100, show: (n) => `${n} ms` },
    tunnel: { label: 'The patient is in a tunnel', value: 0, from: 0, to: 12, show: (n) => (n ? `${n} s` : 'no') },
    line: { label: 'The phone of the patient', value: 'ask', options: { ask: 'asks every 5 seconds', open: 'keeps a line open' } },
    retry: { label: 'Send again, until it is confirmed', value: false },
    numbers: { label: 'Every message has a number', value: false },
  },
  run: (settings): Run => ({ ...talk(settings), numbers: settings.numbers }),
  pace: 2,
  clock: (t) => `${t.toFixed(1)} s`,
  meters: [
    { label: 'Written, but not there yet', at: missing },
    { label: 'There twice', at: doubles },
    { label: 'In the wrong place', at: misplaced },
    { label: 'Trips over the network', at: ({ trips }, t) => trips.filter(({ at }) => at <= t).length },
  ],
  goals: {
    silence: {
      task: 'The doctor sees a tick, and the patient never gets the message.',
      why: 'The tick only said “I have sent it”. Nobody asked whether it has arrived. A tick is worth something only if it is an answer.',
      reached: (run, t, { retry }) => t === run.end && !retry && missing(run, t) > 0,
    },
    twice: {
      task: 'The patient reads the same sentence twice.',
      why: 'The message was there, but its confirmation got lost. So it was sent again. Whoever sends again needs a way to say “this is still the same one”.',
      reached: (run, t) => doubles(run, t) > 0,
    },
    safe: {
      task: 'Half of everything gets lost, and the patient is in a tunnel for 8 seconds or more. In the end, every sentence is there, once, and in the right order.',
      why: 'Sending again brings everything there at least once. The numbers remove what came twice, and sort the rest. Together that feels like “exactly once”, over a network that promises nothing.',
      reached: (run, t, { loss, tunnel }) => t === run.end && loss >= 50 && tunnel >= 8 && !missing(run, t) && !doubles(run, t) && !misplaced(run, t),
    },
  },
  moments: ({ end }) => [{ at: MESSAGES[1]!.at, name: '“Stop the old medicine”' }, { at: MESSAGES[4]!.at, name: '“How do you feel?”' }].filter(({ at }) => at < end),
  model: 'What is not confirmed is sent again after 2.5 seconds. A real app waits a little longer each time, and never the same time as all others.',
})
export default it
export type Props = StageProps<typeof it>
