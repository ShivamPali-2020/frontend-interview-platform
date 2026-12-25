import { useEffect, useState } from 'react'
import { listen } from './portions'

export function Menu() {
  const [left, setLeft] = useState<number>()
  const [onlyVeg, setOnlyVeg] = useState(false)

  // As long as somebody looks at the menu, the kitchen tells us how many portions are left.
  useEffect(() => listen(setLeft), [])

  return (
    <>
      <label><input type="checkbox" checked={onlyVeg} onChange={(e) => setOnlyVeg(e.target.checked)} /> Without egg</label>
      <ul>
        <li>Rajma chawal <b>{left ?? '…'} left</b></li>
        {!onlyVeg && <li>Egg curry <b>12 left</b></li>}
      </ul>
    </>
  )
}
