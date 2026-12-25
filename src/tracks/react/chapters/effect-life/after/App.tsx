import { useEffect, useState } from 'react'
import { connect } from './kitchen'

export default function App() {
  const [city, setCity] = useState('Pune')
  return (
    <>
      <h1>Kitchen wall</h1>
      <div className="row">
        {['Pune', 'Mumbai'].map((name) => (
          <button key={name} aria-pressed={name === city} className="quiet" onClick={() => setCity(name)}>
            {name}
          </button>
        ))}
      </div>
      <Line city={city} />
    </>
  )
}

function Line({ city }: { city: string }) {
  const [messages, setMessages] = useState<string[]>([])
  const [text, setText] = useState('')

  useEffect(() => {
    const line = connect({ city, retry: true }, (message) => {
      setMessages((all) => [...all, message])
    })
    return () => line.close()
  }, [city])

  return (
    <div className="card">
      <label>
        Message <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <button disabled={!text} onClick={() => { setMessages([...messages, `You: ${text}`]); setText('') }}>Send</button>
      <h2>{messages.length} messages</h2>
      {messages.slice(-4).map((message, i) => <p key={i}>{message}</p>)}
    </div>
  )
}
