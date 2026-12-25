import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** `trip` is the way to the next server and back, in milliseconds. `speed` is in kB per millisecond. */
const NETWORKS = { g3: { trip: 300, speed: 0.09 }, g4: { trip: 150, speed: 0.2 }, wifi: { trip: 30, speed: 3 } }
export const PHOTOS = { original: 3000, fitted: 300, modern: 120 }
/** What the way to a server on another continent adds to every trip. */
const FAR = 150
/** The slowest question of the page: its reviews. */
const REVIEWS = 700

type Settings = { network: keyof typeof NETWORKS; phone: 'cheap' | 'new'; how: 'browser' | 'server' | 'stream' | 'prebuilt'; near: boolean; photo: keyof typeof PHOTOS; first: boolean; script: number }
/** One line of the waterfall. Until `starts`, it only waits. */
export type Bar = { name: string; from: number; starts: number; to: number; kB: number }

function load({ network, phone, how, near, photo, first, script }: Settings) {
  const { trip: air, speed } = NETWORKS[network]
  const trip = air + (near ? 0 : FAR)
  const slow = phone === 'cheap' ? 4 : 1
  const paint = 40 * slow
  const bars: Bar[] = [{ name: 'Connect', from: 0, starts: 0, to: 2 * trip, kB: 0 }]
  const moments = { seen: 0, photo: 0, alive: 0 }

  // Files that travel at the same time share the network. One that goes first gets all of it.
  const onTheWay: { bar: Bar; left: number; first: boolean; done: (at: number) => void }[] = []
  function ask(name: string, from: number, wait: number, kB: number, done: (at: number) => void, first = false) {
    const bar = { name, from, starts: from + wait, to: 0, kB }
    bars.push(bar)
    onTheWay.push({ bar, left: kB, first, done })
  }
  const askPhoto = (at: number, first = false) => ask('Photo', at, trip, PHOTOS[photo], (end) => (moments.photo = end + paint), first)
  const askScript = (at: number) =>
    ask('Script', at, trip, script, (end) => {
      const ready = end + script * 0.8 * slow
      bars.push({ name: 'Run the script', from: end, starts: end, to: ready, kB: 0 })
      if (how !== 'browser') return void (moments.alive = ready)
      // Only now does the page find out what it is about.
      ask('Product', ready, trip + 200, 3, (known) => {
        moments.seen = moments.alive = known + paint
        askPhoto(known)
      })
    })

  // A page that is made for you comes from the shop itself, also if there are copies close to you.
  const origin = near ? FAR : 0
  const thinks = { browser: 0, prebuilt: 0, server: origin + REVIEWS, stream: origin + 100 }[how]
  ask('Page', 2 * trip, trip + thinks, how === 'browser' ? 2 : 15, (at) => {
    askScript(at)
    if (how === 'browser') return
    moments.seen = at + paint
    askPhoto(at, first)
  })
  if (how === 'stream') ask('Reviews', 2 * trip, trip + origin + REVIEWS, 8, () => {})

  const STEP = 5
  for (let at = 0; onTheWay.length; at += STEP) {
    const active = onTheWay.filter(({ bar }) => bar.starts <= at)
    const urgent = active.filter((file) => file.first)
    const lucky = urgent.length ? urgent : active
    for (const file of lucky) {
      file.left -= (speed * STEP) / lucky.length
      if (file.left > 0) continue
      file.bar.to = at + STEP
      onTheWay.splice(onTheWay.indexOf(file), 1)
      file.done(at + STEP)
    }
  }
  return { bars, ...moments, end: Math.max(...bars.map((bar) => bar.to), ...Object.values(moments)) + 1200 }
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`
/** The visitors from the advertisement. */
const isTheirs = ({ network, phone }: Settings) => network === 'g4' && phone === 'cheap'

const it = simulation({
  knobs: {
    network: { label: 'Network', value: 'g4', options: { g3: '3G', g4: 'Slow 4G', wifi: 'Wifi' } },
    phone: { label: 'Phone', value: 'cheap', options: { cheap: 'Cheap', new: 'New' } },
    how: { label: 'The page is made', value: 'browser', options: { browser: 'in the browser', server: 'on the server', stream: 'on the server, bit by bit', prebuilt: 'once an hour, before you come' } },
    near: { label: 'Copies close to the people (CDN)', value: false },
    photo: { label: 'The photo', value: 'original', options: { original: '3,000 kB, from the camera', fitted: '300 kB, as wide as the phone', modern: '120 kB, also as AVIF' } },
    first: { label: 'The photo goes first', value: false },
    script: { label: 'JavaScript', value: 500, from: 50, to: 1000, step: 50, show: (n) => `${n} kB` },
  },
  run: (settings) => load(settings),
  pace: 1500,
  clock: seconds,
  meters: [
    { label: 'Waiting for the photo', at: (run, t) => Math.min(t, run.photo), show: seconds, limit: { over: 2500, what: 'Later than 2.5 seconds. Many people are gone by now.' } },
    { label: 'Looks finished, but the button is dead', at: (run, t) => Math.max(0, Math.min(t, run.alive) - Math.max(run.seen, run.photo)), show: seconds },
    { label: 'Loaded', at: ({ bars }, t) => bars.reduce((sum, { starts, to, kB }) => sum + kB * Math.max(0, Math.min(1, (t - starts) / (to - starts || 1))), 0), show: (kB) => `${Math.round(kB).toLocaleString('en')} kB` },
  ],
  goals: {
    dead: {
      task: 'Fool somebody: the page looks finished, but for three more seconds nothing happens when they tap.',
      why: 'The text and the photo came quickly, but the script behind the button was still loading and running. The faster the page appears, the longer this gap can get.',
      reached: (run, t) => t < run.alive && t - Math.max(run.seen, run.photo) >= 3000,
    },
    photo: {
      task: 'A cheap phone on slow 4G: the photo is there within 2.5 seconds.',
      why: 'The page itself names the photo, so the browser can ask for it at once. And the photo is small enough for the line. If one of the two is missing, nothing else helps.',
      reached: (run, t, settings) => isTheirs(settings) && t >= run.photo && run.photo <= 2500,
    },
    second: {
      task: 'The same visitors, and a price that is never old: they read it within one second, see the photo within 2.5, and buy within 3.5.',
      why: 'The server sends the beginning at once and does not wait for the reviews. The photo goes first, and there is little JavaScript left to wait for.',
      reached: (run, t, settings) => isTheirs(settings) && settings.how !== 'prebuilt' && t >= run.alive && t >= run.photo && run.seen <= 1000 && run.photo <= 2500 && run.alive <= 3500,
    },
  },
  moments: ({ seen, photo, alive }) => [{ at: seen, name: 'price' }, { at: photo, name: 'photo' }, { at: alive, name: 'button works' }].toSorted((a, b) => a.at - b.at),
  model: 'Slow 4G is as Lighthouse defines it: 150 ms for a trip, 1.6 Mbit a second. Styles are part of the page, and looking up the address costs nothing here.',
})
export default it
export type Props = StageProps<typeof it>
