/** Every time the server saves a child, `version` grows by one. */
export type Child = { id: string; name: string; weight: string; phone: string; version: number }
export type Changes = Partial<Pick<Child, 'weight' | 'phone'>>

const children: Child[] = [
  { id: 'c1', name: 'Meera', weight: '10.8', phone: '555 0142', version: 4 },
  { id: 'c2', name: 'Kabir', weight: '7.9', phone: '555 0177', version: 2 },
  { id: 'c3', name: 'Zoya', weight: '13.1', phone: '', version: 7 },
]

let isOnline = true
const listeners = new Set<() => void>()
export function setOnline(next: boolean) {
  isOnline = next
  if (next) for (const listener of listeners) listener()
}
/** Calls you whenever the network is back. The function that you get ends this. */
export function onOnline(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

async function travel() {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!isOnline) throw new Error('No network')
}

/** All children, as the server has them. Throws without a network. */
export async function load(): Promise<Child[]> {
  await travel()
  return structuredClone(children)
}

/** The server has a newer version of this child, and has saved nothing. */
export class Conflict extends Error {
  constructor(readonly child: Child) {
    super('Somebody was faster.')
  }
}

/** Saves only these fields, and returns the child with its new version. `version` is the one that you know. Throws without a network. */
export async function save(id: string, changes: Changes, version: number): Promise<Child> {
  await travel()
  const child = children.find((child) => child.id === id)!
  if (child.version !== version) throw new Conflict({ ...child })
  Object.assign(child, changes, { version: version + 1 })
  console.log(`the server saves ${child.name}: ${JSON.stringify(changes)}`)
  return { ...child }
}

let calls = 0
/** Somebody in the clinic changes the first child: once the weight, once the phone. */
export function clinic() {
  const child = children[0]!
  Object.assign(child, calls++ % 2 ? { phone: '555 0199' } : { weight: '11.4' }, { version: child.version + 1 })
  console.log(`the clinic has changed ${child.name}: ${child.weight} kg, ${child.phone}`)
}

/** Survives a restart of the page. In this lab, that is only a promise. */
let text = ''
export const disk = { read: () => text, write: (next: string) => void (text = next) }
