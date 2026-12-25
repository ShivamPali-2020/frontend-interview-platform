import { useState, type SubmitEvent } from 'react'

export default function App() {
  const [phone, setPhone] = useState('')
  const [pincode, setPincode] = useState('')
  const [done, setDone] = useState(false)

  const phoneError = /^\d{10}$/.test(phone) ? '' : 'Enter a phone number with 10 digits'
  const pincodeError = /^\d{6}$/.test(pincode) ? '' : 'Enter a pincode with 6 digits'

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (phoneError || pincodeError) return
    setDone(true)
  }

  if (done) return <p className="ok">Order placed</p>
  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>Checkout</h1>
      <label>
        Phone
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <p className="error">{phoneError}</p>
      <label>
        Pincode
        <input value={pincode} onChange={(e) => setPincode(e.target.value)} />
      </label>
      <p className="error">{pincodeError}</p>
      <button>Place order</button>
    </form>
  )
}
