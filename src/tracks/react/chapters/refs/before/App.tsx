import { useState } from 'react'

export default function App() {
  const [seconds, setSeconds] = useState(0)
  const [noteOpen, setNoteOpen] = useState(false)
  let timer: number | undefined

  function start() {
    timer = window.setInterval(() => setSeconds((s) => s + 1), 1000)
  }

  function stop() {
    window.clearInterval(timer)
  }

  return (
    <>
      <header>
        <h1>Egg timer</h1>
        <h2>{seconds} s</h2>
      </header>
      <div className="row">
        <button onClick={start}>Start</button>
        <button onClick={stop}>Stop</button>
        <button className="quiet" onClick={() => setNoteOpen(true)}>Add a note</button>
      </div>
      {noteOpen && <label>Note <input /></label>}
    </>
  )
}
