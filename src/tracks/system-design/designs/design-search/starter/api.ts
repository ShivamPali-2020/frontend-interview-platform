export type Medicine = { id: number; name: string }
/** The server sends at most four medicines. `complete` means that there are no others. */
export type Answer = { items: Medicine[]; complete: boolean }

/** After this time, in milliseconds, an answer is old. */
export const FRESH_FOR = 60_000

const NAMES = [
  'Pantoprazole 20', 'Pantoprazole 40', 'Paracetamol 500', 'Paracetamol 650', 'Paracetamol drops', 'Paraffin cream', 'Paroxetine 20',
  'Penicillin V', 'Pilocarpine drops', 'Piroxicam gel', 'Prednisolone 5', 'Pregabalin 75', 'Propranolol 40',
]

/** Slow, and sometimes slower. Searching for "err" fails. */
export async function suggest(text: string): Promise<Answer> {
  await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 900))
  console.log(`the server was asked for "${text}"`)
  if (text === 'err') throw new Error('Service unavailable')
  const found = NAMES.filter((name) => name.toLowerCase().startsWith(text))
  return { items: found.slice(0, 4).map((name) => ({ id: NAMES.indexOf(name), name })), complete: found.length <= 4 }
}
