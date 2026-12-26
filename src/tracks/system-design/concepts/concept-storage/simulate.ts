import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** What localStorage holds, and how large one photo is, in MB. As text, a photo grows by a third. */
export const [ROOM, PHOTO] = [5, 2]
const AS_TEXT = PHOTO * (4 / 3)
export type Place = 'page' | 'local' | 'idb' | 'cookie'
/** Everything that the mechanic would not like to lose. */
export type Thing = 'ticket' | 'text' | 'photo 1' | 'photo 2' | 'photo 3'
const PHOTOS: Thing[] = ['photo 1', 'photo 2', 'photo 3']
type Settings = { ticket: 'local' | 'cookie'; text: 'page' | 'local' | 'idb'; photos: 'page' | 'local' | 'idb'; server: boolean }

/** What happens, and where everything lies afterwards. Something that is nowhere is lost. */
export type Step = { at: number; name: string; places: Partial<Record<Thing, Place>>; sent: Thing[]; wrong?: string; fine?: string }

function week({ ticket, text, photos, server }: Settings) {
  const steps: Step[] = []
  let places: Step['places'] = {}
  let sent: Thing[] = []
  const add = (at: number, name: string, change: () => Pick<Step, 'wrong' | 'fine'> = () => ({})) => steps.push({ at, name, ...change(), places: { ...places }, sent: [...sent] })
  const inLocal = () => (Object.entries(places) as [Thing, Place][]).reduce((sum, [thing, place]) => sum + (place === 'local' && PHOTOS.includes(thing) ? AS_TEXT : 0), 0)
  const stays = (kept: (thing: Thing, place: Place) => boolean) => { places = Object.fromEntries((Object.entries(places) as [Thing, Place][]).filter(([thing, place]) => kept(thing, place))) }

  add(1, 'signs in', () => { places.ticket = ticket; return {} })
  add(4, 'writes the report', () => { places.text = text; return {} })
  PHOTOS.forEach((photo, i) => add(7 + i * 2, `takes ${photo}`, () => {
    if (photos === 'local' && inLocal() + AS_TEXT > ROOM) return { wrong: 'QuotaExceededError' }
    places[photo] = photos
    return {}
  }))
  const taken = Object.keys(places).length
  add(15, 'closes the page and opens it again', () => {
    stays((_, place) => place !== 'page')
    const lost = taken - Object.keys(places).length
    return lost ? { wrong: `${lost === 1 ? 'one thing is' : `${lost} things are`} gone` } : { fine: 'everything is still there' }
  })
  // The network is back, outside of the lift.
  if (server) add(20, 'goes outside, into the network', () => { sent = (Object.keys(places) as Thing[]).filter((thing) => thing !== 'ticket'); return { fine: 'the server has it, too' } })
  add(24, 'a foreign script looks around', () => (places.ticket === 'local' ? { wrong: 'it has the ticket' } : { fine: 'it cannot see the ticket' }))
  add(29, 'eight days later, in Safari', () => {
    // What scripts have stored is deleted. What the server has set stays.
    stays((_, place) => place === 'cookie')
    return places.ticket && sent.length === 4 ? { fine: 'nothing is missing' } : { wrong: sent.length || places.ticket ? 'not everything is left' : 'nothing is left' }
  })
  return { end: 34, steps, photos: photos === 'page' ? 'nobody' : photos }
}
type Run = ReturnType<typeof week>
export const stepAt = ({ steps }: Run, t: number) => steps.findLast(({ at }) => at <= t)
/** What is still somewhere, on the phone or at the server. */
export const leftOf = ({ places, sent }: Step) => new Set([...Object.keys(places), ...sent]).size
const named = ({ steps }: Run, word: string) => steps.find(({ name }) => name.includes(word))!
export const used = (step?: Step) => (step ? PHOTOS.filter((photo) => step.places[photo] === 'local').length * AS_TEXT : 0)

const it = simulation({
  knobs: {
    ticket: { label: 'The ticket that says who they are', value: 'local', options: { local: 'in localStorage', cookie: 'in a cookie with HttpOnly' } },
    text: { label: 'The text of the report', value: 'page', options: { page: 'only in the page', local: 'in localStorage', idb: 'in IndexedDB' } },
    photos: { label: 'Three photos', value: 'page', options: { page: 'only in the page', local: 'in localStorage, as text', idb: 'in IndexedDB' } },
    server: { label: 'As soon as there is a network, send it to the server', value: false },
  },
  run: (settings) => week(settings),
  pace: 2,
  clock: (t) => (t < 15 ? 'in the lift' : t < 29 ? 'after work' : 'eight days later'),
  meters: [
    { label: 'Still somewhere', at: (run, t) => { const step = stepAt(run, t); return step ? leftOf(step) : 0 }, show: (n) => `${n} of 5` },
    { label: 'In localStorage', at: (run, t) => used(stepAt(run, t)), show: (n) => `${n.toFixed(1)} of ${ROOM} MB` },
    { label: 'Something went wrong', at: ({ steps }, t) => steps.filter(({ at, wrong }) => at <= t && wrong).length, limit: { over: 0, what: 'Look at the red words, and at the place where it was.' } },
  ],
  goals: {
    full: {
      task: 'The mechanic takes a photo, and there is no room for it, although the phone is nearly empty.',
      why: 'localStorage holds about 5 MB for the whole site, however large the phone is. And it only knows text, so a photo grows by a third. If nobody catches the error, the app says “saved”, and it is not.',
      reached: (run, t) => run.steps.some(({ at, wrong }) => at <= t && wrong === 'QuotaExceededError'),
    },
    safe: {
      task: 'The page is closed, and nothing is lost. A foreign script does not find the ticket.',
      why: 'IndexedDB takes photos as they are, and has far more room. A cookie with HttpOnly travels with each request, but no script can read it, not even your own.',
      reached: (run, t) => t >= 24 && !named(run, 'closes').wrong && !named(run, 'foreign').wrong && !run.steps.some(({ wrong }) => wrong === 'QuotaExceededError'),
    },
    all: {
      task: 'After eight days without a visit, in Safari, nothing is missing.',
      why: 'What scripts store in the browser is only borrowed. Safari deletes it after a while, people clean up, and phones get lost. It is safe when your server has it.',
      reached: (run, t) => t >= 29 && !named(run, 'eight').wrong,
    },
  },
  moments: ({ steps }) => steps.filter(({ at }) => at >= 11).map(({ at, name }) => ({ at, name })),
  model: 'Safari counts seven days on which the browser was used without a visit to your site. Other browsers delete only when the disk gets full. The sizes are typical, not exact.',
})
export default it
export type Props = StageProps<typeof it>
