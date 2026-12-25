import { latest, simulation, type StageProps } from '@/kinds/designs/simulation'

/** On a cheap laptop: what it takes to draw at all, and for every word that is read again. In seconds. */
const [DRAW, WORD] = [0.004, 0.0001]
const PARAGRAPH = 60
const FRAME = 1 / 60

type Settings = { speed: number; length: number; stream: boolean; draw: 'word' | 'frame' | 'tenth'; parse: 'all' | 'last'; stop: number; how: 'hide' | 'tell' }
/** The page draws from `at` to `end`. Meanwhile, it can do nothing else. Then `words` are on the screen. */
type Task = { at: number; end: number; words: number }

/** What the model has written, whether somebody reads it or not. It writes until `written`. */
export const writtenAt = ({ speed, written }: { speed: number; written: number }, t: number) => Math.floor(Math.min(t, written) * speed + 1e-6)

function answer({ speed, length, stream, draw, parse, stop, how }: Settings) {
  const stopped = stop > 0 && stop < length / speed ? stop : Infinity
  const written = Math.min(length / speed, how === 'tell' ? stopped : Infinity)
  const wordsAt = (t: number) => writtenAt({ speed, written }, t)

  const tasks: Task[] = []
  let free = 0
  function drawAt(at: number, words: number) {
    const start = Math.max(at, free)
    // After "Stop", nobody wants to see more.
    if (words <= (tasks.at(-1)?.words ?? 0) || start > stopped) return
    free = start + DRAW + (parse === 'all' ? words : (words % PARAGRAPH) + 1) * WORD
    tasks.push({ at: start, end: free, words })
  }
  const shownUntil = Math.min(written, stopped)
  if (!stream) drawAt(shownUntil, wordsAt(shownUntil))
  else if (draw === 'word') for (let word = 1; word <= wordsAt(shownUntil); word++) drawAt(word / speed, word)
  // The next picture comes when its time has come, and the page is free again.
  else for (let at = 0; at <= shownUntil + 1; at = Math.max(at + (draw === 'frame' ? FRAME : 0.1), free)) drawAt(at, wordsAt(Math.min(at, shownUntil)))

  const finished = Math.max(written, tasks.at(-1)?.end ?? 0)
  // Nobody waits for ever.
  return { tasks, speed, written, stopped, first: tasks[0]?.end ?? Infinity, end: Math.min(finished, written + 15) + 1.5 }
}

type Run = ReturnType<typeof answer>
export const shownAt = ({ tasks }: Run, t: number) => latest(tasks.map(({ end, words }) => ({ at: end, words })), t)?.words ?? 0
const behind = (run: Run, t: number) => writtenAt(run, Math.min(t, run.stopped)) - shownAt(run, t)
/** How much of the last half second the page was busy. */
export const busyAt = ({ tasks }: Run, t: number) => tasks.reduce((sum, { at, end }) => sum + Math.max(0, Math.min(end, t) - Math.max(at, t - 0.5)), 0) / 0.5
/** Every moment of a run, close enough. */
const always = (run: Run, test: (t: number) => boolean) => Array.from({ length: 201 }, (_, i) => (run.end * i) / 200).every(test)

const it = simulation({
  knobs: {
    speed: { label: 'The model writes', value: 20, from: 10, to: 200, step: 10, show: (n) => `${n} words a second` },
    length: { label: 'The answer has', value: 300, from: 100, to: 2000, step: 100, show: (n) => `${n} words` },
    stream: { label: 'Show it while it is written', value: false },
    draw: { label: 'Draw the page', value: 'word', options: { word: 'for every word', frame: 'in every frame', tenth: '10 times a second' } },
    parse: { label: 'For each picture, read', value: 'all', options: { all: 'the whole answer', last: 'only the last paragraph' } },
    stop: { label: 'Somebody taps “Stop”', value: 0, from: 0, to: 10, show: (n) => (n ? `after ${n} s` : 'never') },
    how: { label: '“Stop” means', value: 'hide', options: { hide: 'hide the rest', tell: 'tell the server' } },
  },
  run: (settings) => answer(settings),
  pace: 2,
  clock: (t) => `${t.toFixed(1)} s`,
  meters: [
    { label: 'Nothing to see for', at: (run, t) => Math.min(t, run.first), show: (n) => `${n.toFixed(1)} s`, limit: { over: 3, what: 'Many people think that the page is broken.' } },
    { label: 'Words that the page is behind', at: (run, t) => behind(run, t) },
    { label: 'The page is busy', at: (run, t) => 100 * busyAt(run, t), show: (n) => `${Math.round(n)} %`, limit: { over: 50, what: 'Scrolling and tapping have to wait.' } },
    { label: 'Words that you pay for', at: (run, t) => writtenAt(run, t) },
  ],
  goals: {
    late: {
      task: 'The model has finished an answer of 1,000 words or less, and five seconds later the page is still not there.',
      why: 'For every new word, the page read the whole answer again. The longer the answer, the longer each step. In the end, the words came faster than the page could draw them.',
      reached: (run, t, { length, stream }) => stream && length <= 1000 && t >= run.written + 5 && behind(run, t) > 0,
    },
    smooth: {
      task: '2,000 words at 100 a second or more: the page is never more than 30 words behind, and never busy for more than half of the time.',
      why: 'Nobody reads a hundred words in a second. So the page collects them, draws a few times in a second, and leaves alone what is already finished.',
      reached: (run, t, { length, speed, stream }) => stream && t === run.end && length === 2000 && speed >= 100 && always(run, (t) => behind(run, t) <= 30 && busyAt(run, t) <= 0.5),
    },
    bill: {
      task: 'Somebody stops after 3 seconds or earlier. You do not pay for a single word that comes later.',
      why: '“Stop” is a message for the server, and the server has to pass it on to the model. If the page only hides the rest, the model goes on writing, and you go on paying.',
      reached: (run, t, { stop }) => t === run.end && run.stopped <= 3 && stop > 0 && writtenAt(run, run.end) <= writtenAt(run, run.stopped),
    },
  },
  moments: ({ first, written, end }) => [{ at: first, name: 'first words' }, { at: written, name: 'the model is done' }].filter(({ at }) => at < end).toSorted((a, b) => a.at - b.at),
  model: 'A cheap laptop, and invented costs: 4 ms for each picture, and 0.1 ms for each word that is read for it. Measure your own page.',
})
export default it
export type Props = StageProps<typeof it>
