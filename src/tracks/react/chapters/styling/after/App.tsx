import { useState } from 'react'
import { Board } from './Board'
import { theme } from './theme'

export default function App() {
  const [dark, setDark] = useState(false)
  return (
    <div data-theme={dark ? 'dark' : 'light'} style={{ margin: -20, padding: 20, minHeight: '100vh', background: 'var(--paper)', color: 'var(--ink)' }}>
      <style>{theme}</style>
      <label><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> It is dark in the kitchen</label>
      <Board />
    </div>
  )
}
