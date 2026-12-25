import { useState, type SubmitEvent } from 'react'

const fields = [
  { name: 'phone', label: 'Phone', autoComplete: 'tel' },
  { name: 'pincode', label: 'Pincode', autoComplete: 'postal-code' },
] as const
type Name = (typeof fields)[number]['name']

function validate(values: Record<Name, string>): Partial<Record<Name, string>> {
  return {
    phone: /^\d{10}$/.test(values.phone) ? undefined : 'Enter a phone number with 10 digits',
    pincode: /^\d{6}$/.test(values.pincode) ? undefined : 'Enter a pincode with 6 digits',
  }
}

export default function App() {
  const [values, setValues] = useState({ phone: '', pincode: '' })
  const [visited, setVisited] = useState<Partial<Record<Name, boolean>>>({})
  const [done, setDone] = useState(false)
  const errors = validate(values)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = fields.find(({ name }) => errors[name])
    if (!wrong) return setDone(true)
    setVisited({ phone: true, pincode: true })
    event.currentTarget.querySelector<HTMLInputElement>(`[name=${wrong.name}]`)?.focus()
  }

  if (done) return <p className="ok">Order placed</p>
  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>Checkout</h1>
      {fields.map(({ name, label, autoComplete }) => {
        const error = visited[name] && errors[name]
        return (
          <div key={name}>
            <label>
              {label}
              <input
                name={name}
                inputMode="numeric"
                autoComplete={autoComplete}
                value={values[name]}
                onChange={(e) => setValues({ ...values, [name]: e.target.value })}
                onBlur={() => setVisited({ ...visited, [name]: true })}
                aria-invalid={!!error}
                aria-describedby={`${name}-error`}
              />
            </label>
            <p id={`${name}-error`} className="error">{error}</p>
          </div>
        )
      })}
      <button>Place order</button>
    </form>
  )
}
