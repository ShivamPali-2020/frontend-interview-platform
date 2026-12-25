import type { ReviewData } from './reviews'

/** Words between stars become bold: "*very* good". */
const formatted = (text: string) => text.replace(/\*(.+?)\*/g, '<b>$1</b>')

export function Review({ review }: { review: ReviewData }) {
  return (
    <li>
      <h3>{review.name}</h3>
      <p dangerouslySetInnerHTML={{ __html: formatted(review.text) }} />
    </li>
  )
}
