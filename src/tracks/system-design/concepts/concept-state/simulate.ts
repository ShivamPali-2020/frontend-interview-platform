import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** The components of the page. A row stands for one of 200 products. */
export const ROWS = 200
export type Node = 'Page' | 'Header' | 'Cart' | 'Main' | 'Filter' | 'List' | 'Rows' | 'Menu' | 'Footer'
/** Who stands below whom, and how many of them there are. */
export const TREE: Record<Node, { below: Node[]; count: number }> = {
  Page: { below: ['Header', 'Main', 'Footer'], count: 1 },
  Header: { below: ['Cart', 'Menu'], count: 1 },
  Cart: { below: [], count: 1 },
  Menu: { below: [], count: 1 },
  Main: { below: ['Filter', 'List'], count: 1 },
  Filter: { below: [], count: 1 },
  List: { below: ['Rows'], count: 1 },
  Rows: { below: [], count: ROWS },
  Footer: { below: [], count: 1 },
}
export const PLACES = { page: 'at the top', near: 'next to those who need it', url: 'in the address', store: 'in a store', server: 'in a cache of the server’s data' }
export type Where = keyof typeof PLACES
type Settings = { word: 'page' | 'near' | 'url'; menu: 'page' | 'near'; cart: 'page' | 'store'; products: 'page' | 'server' }

const family = (node: Node): Node[] => [node, ...TREE[node].below.flatMap(family)]

/** Who draws itself again when this value changes. */
function redraws(what: 'word' | 'menu' | 'cart' | 'products', settings: Settings): Node[] {
  const where = settings[what]
  if (where === 'page') return family('Page')
  if (what === 'menu') return ['Menu']
  if (what === 'cart') return ['Cart']
  if (what === 'products') return family('List')
  return family('Main')
}

/** What the person does, who draws itself again, and what is wrong or right afterwards. */
export type Step = { at: number; name: string; draws: Node[]; wrong?: string; fine?: string }

function evening(settings: Settings) {
  const { word, cart, products } = settings
  const draws = (what: 'word' | 'menu' | 'cart' | 'products') => redraws(what, settings)
  const kept = word === 'url'
  const steps: Step[] = [
    { at: 2, name: 'opens the menu', draws: draws('menu') },
    { at: 5, name: 'types “s”', draws: draws('word') },
    { at: 6, name: 'types “h”', draws: draws('word') },
    { at: 7, name: 'types “o”', draws: draws('word') },
    { at: 10, name: 'puts shoes into the cart', draws: draws('cart') },
    { at: 14, name: 'loads the page again', draws: [], wrong: kept ? (cart === 'page' ? 'the cart is empty' : undefined) : cart === 'page' ? 'word and cart are gone' : 'the word is gone', fine: 'all of it is still there' },
    { at: 19, name: 'sends the link to a friend', draws: [], wrong: kept ? undefined : 'the friend sees 200 products', fine: 'the friend sees the shoes' },
    { at: 24, name: 'comes back after an hour', draws: draws('products'), wrong: products === 'page' ? 'prices from an hour ago' : undefined, fine: 'the prices are new' },
  ]
  return { end: 28, steps }
}
type Run = ReturnType<typeof evening>
export const drawnBy = (step: Step) => step.draws.reduce((sum, node) => sum + TREE[node].count, 0)
/** The menu and the cart are small things. */
const calm = (steps: Step[]) => [steps[0]!, steps[4]!].every((step) => drawnBy(step) === 1)
export const stepAt = ({ steps }: Run, t: number) => steps.findLast(({ at }) => at <= t)

const it = simulation({
  knobs: {
    word: { label: 'The word in the search box', value: 'page', options: { page: 'at the top', near: 'next to the list', url: 'in the address' } },
    menu: { label: 'Whether the menu is open', value: 'page', options: { page: 'at the top', near: 'in the menu' } },
    cart: { label: 'The cart', value: 'page', options: { page: 'at the top', store: 'in a store that is saved' } },
    products: { label: 'The products of the server', value: 'page', options: { page: 'at the top, loaded once', server: 'in a cache that asks again' } },
  },
  run: (settings) => evening(settings),
  pace: 2,
  clock: (t) => `${t.toFixed(0)} s`,
  meters: [
    { label: 'Drawn again, this time', at: (run, t) => { const step = stepAt(run, t); return step ? drawnBy(step) : 0 }, limit: { over: 206, what: 'The whole page, for one small change.' } },
    { label: 'Drawn again, all together', at: ({ steps }, t) => steps.filter(({ at }) => at <= t).reduce((sum, step) => sum + drawnBy(step), 0) },
    { label: 'Lost or wrong', at: ({ steps }, t) => steps.filter(({ at, wrong }) => at <= t && wrong).length, limit: { over: 0, what: 'Something was in the wrong place, and now it is gone or old.' } },
  ],
  goals: {
    friend: {
      task: 'The friend opens the link and sees the same shoes. After a reload, the word is still there.',
      why: 'What belongs into a link belongs into the address. There, a reload, the back button and a friend get it for nothing.',
      reached: ({ steps }, t) => t >= 19 && !steps.find(({ name }) => name.startsWith('sends'))!.wrong,
    },
    calm: {
      task: 'The menu opens, and only one component draws itself again. The same when shoes land in the cart.',
      why: 'A value that only one place needs lives in this place. Whoever stands above does not know about it, and so has nothing to do.',
      reached: ({ steps }, t) => t >= 10 && calm(steps),
    },
    right: {
      task: 'The same again for the whole evening, and nothing is lost or old.',
      why: 'Four values, four places: the address for what one can share, the menu for itself, a store for what many need, and a cache for what belongs to the server. That one is only a copy, and it knows that it gets old.',
      reached: ({ steps, end }, t) => t === end && calm(steps) && steps.every(({ wrong }) => !wrong),
    },
  },
  moments: (run) => [run.steps[1]!, run.steps[5]!, run.steps[7]!].map(({ at, name }) => ({ at, name })),
  model: `One page with ${ROWS} products, without memo. With the React Compiler, fewer components would draw themselves again. What is lost would still be lost.`,
})
export default it
export type Props = StageProps<typeof it>
