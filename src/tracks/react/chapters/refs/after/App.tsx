import { useEffect, useRef, useState } from 'react'

export default function App() {
  const [seconds, setSeconds] = useState(0)
  const [noteOpen, setNoteOpen] = useState(false)
  const timer = useRef<number>(undefined)

  function start() {
    stop()
    timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
  }

  function stop() {
    window.clearInterval(timer.current)
  }

  useEffect(() => stop, [])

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
      {noteOpen && <label>Note <input autoFocus /></label>}
    </>
  )
}
