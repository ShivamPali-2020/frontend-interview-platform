import { Lunch } from './Lunch'

export function Board({ dark }: { dark: boolean }) {
  return (
    <>
      <h1>Next lunches</h1>
      <Lunch dish="Rajma chawal" minutes={12} dark={dark} />
      <Lunch dish="Paneer thali" minutes={18} allergy="peanuts" dark={dark} />
      <Lunch dish="Curd rice" minutes={25} allergy="milk" dark={dark} />
      <p style={{ color: '#7b6a5a' }}>Three lunches are waiting for the rider.</p>
    </>
  )
}
