import { latest, simulation, type StageProps } from '@/kinds/designs/simulation'

/** Photo, name, text, three buttons: a post is small, and still 25 elements. */
export const ELEMENTS = 25
/** What fits on the screen, and what a virtual list keeps ready above and below. */
export const VISIBLE = 3
const SPARE = 4
/** Two minutes on the sofa, in steps of a tenth of a second. */
const [END, STEP] = [120, 0.1]

type Settings = { thumb: number; page: number; ahead: number; delay: number; fresh: number; way: 'offset' | 'cursor'; virtual: boolean }

function scroll({ thumb, page, ahead, delay, fresh, way }: Settings) {
  const requests: { at: number; arrives: number; from: number }[] = []
  /** Every post that is in the list, by its number at the server. New ones have numbers below zero. */
  const posts: number[] = []
  const seen = new Set<number>()
  const twice = new Set<number>()
  const steps: { at: number; top: number; loaded: number; waited: number; twice: number }[] = []
  let [top, waited] = [0, 0]
  let open: (typeof requests)[number] | undefined

  const count = Math.round(END / STEP)
  for (let i = 0; i <= count; i++) {
    const at = i * STEP
    if (open && open.arrives <= at) {
      for (let n = 0; n < page; n++) {
        const post = open.from + n
        if (seen.has(post)) twice.add(posts.length)
        seen.add(post)
        posts.push(post)
      }
      open = undefined
    }
    if (!open && posts.length - top - VISIBLE <= ahead) {
      // "Give me the posts from number 20 on": but by now, new posts have moved everything down.
      const moved = way === 'offset' ? Math.floor((at * fresh) / 60) : 0
      open = { at, arrives: at + (delay + page * 30) / 1000, from: posts.length - (posts.length ? moved : 0) }
      requests.push(open)
    }
    const last = Math.max(0, posts.length - VISIBLE)
    if (posts.length && top + thumb * STEP <= last) top += thumb * STEP
    else {
      top = Math.max(top, last)
      // The first page is not the end of the list.
      if (posts.length) waited += STEP
    }
    steps.push({ at, top, loaded: posts.length, waited, twice: [...twice].filter((place) => place < top + VISIBLE).length })
  }
  return { requests, posts, twice, steps, first: requests[0]!.arrives, end: END }
}

type Run = ReturnType<typeof scroll> & { virtual: boolean }
export const momentOf = (run: Run, t: number) => latest(run.steps, t + STEP / 2) ?? run.steps[0]!
/** Which posts are elements of the page right now. */
export function inPage(run: Run, t: number): [from: number, to: number] {
  const { top, loaded } = momentOf(run, t)
  return run.virtual ? [Math.max(0, Math.floor(top) - SPARE), Math.min(loaded, Math.ceil(top) + VISIBLE + SPARE)] : [0, loaded]
}
const elements = (run: Run, t: number) => {
  const [from, to] = inPage(run, t)
  return (to - from) * ELEMENTS
}
const inAHurry = ({ thumb, delay }: Settings) => thumb >= 4 && delay >= 1000

const it = simulation({
  knobs: {
    thumb: { label: 'They scroll', value: 2, from: 0.5, to: 5, step: 0.5, show: (n) => `${n} posts a second` },
    delay: { label: 'The server needs', value: 600, from: 100, to: 2000, step: 100, show: (n) => `${n} ms` },
    fresh: { label: 'New posts', value: 0, from: 0, to: 30, step: 5, show: (n) => `${n} a minute` },
    page: { label: 'Posts in one answer', value: 10, from: 5, to: 50, step: 5 },
    ahead: { label: 'Ask when this many are left', value: 0, from: 0, to: 20 },
    way: { label: 'Ask for', value: 'offset', options: { offset: 'the posts from number 20 on', cursor: 'what comes after this post' } },
    virtual: { label: 'Only what you see is in the page', value: false },
  },
  run: (settings): Run => ({ ...scroll(settings), virtual: settings.virtual }),
  pace: 6,
  clock: (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`,
  meters: [
    { label: 'Elements in the page', at: elements, show: (n) => n.toLocaleString('en'), limit: { over: 1400, what: 'Lighthouse calls this too much. Every change of the page gets slower.' } },
    { label: 'Time in front of a spinner', at: (run, t) => momentOf(run, t).waited, show: (n) => `${n.toFixed(1)} s` },
    { label: 'Posts that they saw twice', at: (run, t) => momentOf(run, t).twice },
    { label: 'Loaded, but not seen yet', at: (run, t) => Math.max(0, momentOf(run, t).loaded - Math.ceil(momentOf(run, t).top) - VISIBLE) },
  ],
  goals: {
    twice: {
      task: 'Show somebody the same bird twice.',
      why: 'New posts came in at the top and pushed all others down. “From number 20 on” now begins with posts that were already there. In a list that moves, a number is not a place.',
      reached: (run, t) => momentOf(run, t).twice > 0,
    },
    smooth: {
      task: 'At least 4 posts a second, and a server that needs a second or more: nobody ever sees a spinner after the first answer.',
      why: 'You asked early enough. While an answer travels, the thumb goes on: at 4 posts a second and a bit more than a second of waiting, five or six posts are gone.',
      reached: (run, t, settings) => t === run.end && inAHurry(settings) && momentOf(run, t).waited === 0,
    },
    light: {
      task: 'The same hurry, with 20 new posts a minute: no spinner, no bird twice, never too many elements, and in the end at most 20 posts were loaded for nothing.',
      why: 'A place in the list is now a post and not a number. The page holds only what one can see. And small answers waste little when somebody stops.',
      reached: (run, t, settings) => {
        const { waited, twice, loaded, top } = momentOf(run, t)
        return t === run.end && inAHurry(settings) && settings.fresh >= 20 && !waited && !twice && settings.virtual && loaded - Math.ceil(top) - VISIBLE <= 20
      },
    },
  },
  model: 'One person scrolls for two minutes without a break. A post has 25 elements here. Look into your own feed: it is often more.',
})
export default it
export type Props = StageProps<typeof it>
