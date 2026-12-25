import { Lunch } from './Lunch'

export function Board() {
  return (
    <>
      <h1>Next lunches</h1>
      <Lunch dish="Rajma chawal" minutes={12} />
      <Lunch dish="Paneer thali" minutes={18} allergy="peanuts" />
      <Lunch dish="Curd rice" minutes={25} allergy="milk" />
      <p style={{ color: 'var(--soft)' }}>Three lunches are waiting for the rider.</p>
    </>
  )
}
