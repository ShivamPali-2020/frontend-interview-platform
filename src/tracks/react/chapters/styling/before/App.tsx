import { useState } from 'react'
import { Board } from './Board'

export default function App() {
  const [dark, setDark] = useState(false)
  return (
    <div style={{ margin: -20, padding: 20, minHeight: '100vh', background: dark ? '#211a14' : '#fdf8f1', color: dark ? '#fdf8f1' : '#2b2118' }}>
      <label><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> It is dark in the kitchen</label>
      <Board dark={dark} />
    </div>
  )
}
