export type Customer = { id: number; name: string; messages: string[] }

/** The open conversations. */
export const customers: Customer[] = [
  { id: 118, name: 'Arjun Mehta', messages: ['My parcel should have been here on Monday. Where is it?'] },
  { id: 121, name: 'Meera Joshi', messages: ['Can I still change the colour of my order?'] },
  { id: 130, name: 'Ines Costa', messages: ['The invoice has the wrong name on it.'] },
]

/** How long an answer can be taken back, in milliseconds. */
export const UNDO_MS = 3000

/** Sends an answer to a customer. After this, it cannot be taken back. */
export async function send(_customer: number, _text: string) {
  await new Promise((resolve) => setTimeout(resolve, 150))
}
