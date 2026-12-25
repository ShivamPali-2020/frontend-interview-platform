import { StrictMode, useState } from 'react'
import { Checkout } from './Checkout'

/** Two laptops, one app. Kabir has removed Strict Mode from the start file. Nothing has to change here. */
export default function App() {
  const [laptop, setLaptop] = useState('Kabir')
  return (
    <>
      <div className="row">
        <button className="quiet" aria-pressed={laptop === 'Kabir'} onClick={() => setLaptop('Kabir')}>Kabir's laptop</button>
        <button className="quiet" aria-pressed={laptop === 'You'} onClick={() => setLaptop('You')}>Your laptop, with Strict Mode</button>
      </div>
      {laptop === 'You' ? <StrictMode><Checkout /></StrictMode> : <Checkout />}
    </>
  )
}
