import type { ReviewData } from './reviews'

/** Words between stars become bold: "*very* good". The pieces stay text, so nothing in them can become an element. */
const formatted = (text: string) => text.split(/\*(.+?)\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))

export function Review({ review }: { review: ReviewData }) {
  return (
    <li>
      <h3>{review.name}</h3>
      <p>{formatted(review.text)}</p>
    </li>
  )
}
