import { useState, type KeyboardEvent } from 'react'

const cities = ['Pune', 'Mumbai', 'Lucknow']
type PickerProps = { value: string; onChange: (city: string) => void }

function CustomerPicker({ value, onChange }: PickerProps) {
  const [active, setActive] = useState(0)

  function handleKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') setActive((active + 1) % cities.length)
    else if (event.key === 'ArrowUp') setActive((active + cities.length - 1) % cities.length)
    else if (event.key === 'Enter') onChange(cities[active]!)
    else return
    event.preventDefault()
  }

  return (
    <div role="listbox" aria-label="Customer city" tabIndex={0} aria-activedescendant={`customer-${active}`} onKeyDown={handleKey}>
      {cities.map((city, i) => (
        <div key={city} id={`customer-${i}`} role="option" aria-selected={city === value} data-active={i === active} onClick={() => onChange(city)}>
          {city}
        </div>
      ))}
    </div>
  )
}

function KitchenPicker({ value, onChange }: PickerProps) {
  return (
    <div className="row" style={{ marginTop: 8 }}>
      {cities.map((city) => (
        <div key={city} className="card" style={{ fontSize: 20, background: city === value ? '#f7ebdc' : '#fff' }} onClick={() => onChange(city)}>
          {city}
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const [customer, setCustomer] = useState('Pune')
  const [kitchen, setKitchen] = useState('Pune')
  return (
    <>
      <h2>Customer app: {customer}</h2>
      <CustomerPicker value={customer} onChange={setCustomer} />
      <h2>Kitchen screen: {kitchen}</h2>
      <KitchenPicker value={kitchen} onChange={setKitchen} />
    </>
  )
}
