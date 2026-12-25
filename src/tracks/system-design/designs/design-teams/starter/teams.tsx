import { useState, type ComponentType } from 'react'

/** One part of the page. `version` is what its team has brought today. `stable` is the last one that worked for a long time. */
export type Part = { name: string; version: string; stable: string }
export type Problem = { name: string; version: string; reason: 'missing' | 'late' | 'broken' }
/** So many milliseconds may pass until a part is there. */
export const PATIENCE = 3000

/** Tells you which parts belong on the page, at once and whenever that changes. Call the answer to stop listening. */
export function listen(hear: (parts: Part[]) => void) {
  hear([
    { name: 'Search', version: '14', stable: '13' },
    { name: 'Offers', version: '8', stable: '7' },
    { name: 'For you', version: '22', stable: '21' },
    { name: 'Cart', version: '5', stable: '4' },
  ])
  return () => {}
}

/** Loads one version of a part, as `import()` does. It can fail, and it can take for ever. */
export async function load(name: string, version: string): Promise<{ default: ComponentType }> {
  const build = shelf[`${name} ${version}`]
  await new Promise((done) => setTimeout(done, 200))
  if (!build) throw new Error(`There is no ${name} ${version}`)
  return build()
}

/** Tells the team what has happened to its part. */
export const report = (problem: Problem) => console.log(`${problem.name} ${problem.version} is ${problem.reason}`)

// What the teams have built. You cannot change it, and you cannot trust it.

type Build = () => Promise<{ default: ComponentType }>
const ready = (part: ComponentType): Build => async () => ({ default: part })

const Search = ({ version }: { version: string }) => (
  <label className="block text-sm font-medium">
    What are you looking for?
    <input className="mt-1 block w-full rounded-lg border border-gray-400 px-3 py-2 font-normal" />
    <span className="text-xs font-normal text-gray-500">Search {version}</span>
  </label>
)

function Cart({ version, most }: { version: string; most: number }) {
  const [count, setCount] = useState(0)
  if (count > most) throw new Error(`No price for ${count} things`)
  return (
    <div className="space-y-2 text-sm">
      <p>{count} things in your cart</p>
      <button onClick={() => setCount(count + 1)} className="rounded-lg border border-gray-400 px-3 py-1.5">Add one</button>
      <p className="text-xs text-gray-500">Cart {version}</p>
    </div>
  )
}

function Offers({ version, prices }: { version: string; prices: Record<string, { rupees: number }> }) {
  return (
    <ul className="space-y-1 text-sm">
      {['Lamp', 'Chair'].map((name) => <li key={name} className="flex justify-between"><span>{name}</span><b>₹{prices[name]!.rupees}</b></li>)}
      <li className="text-xs text-gray-500">Offers {version}</li>
    </ul>
  )
}

const shelf: Record<string, Build> = {
  'Search 14': ready(() => <Search version="14" />),
  'Search 13': ready(() => <Search version="13" />),
  // One price is missing.
  'Offers 8': ready(() => <Offers version="8" prices={{ Lamp: { rupees: 899 } }} />),
  'Offers 7': ready(() => <Offers version="7" prices={{ Lamp: { rupees: 999 }, Chair: { rupees: 2499 } }} />),
  // It never arrives. And somebody has deleted version 21.
  'For you 22': () => new Promise(() => {}),
  'Cart 5': ready(() => <Cart version="5" most={3} />),
  'Cart 4': ready(() => <Cart version="4" most={99} />),
}
