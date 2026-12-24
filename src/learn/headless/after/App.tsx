import { useState } from 'react'
import { useListbox } from './useListbox'

const cities = ['Pune', 'Mumbai', 'Lucknow']
type PickerProps = { value: string; onChange: (city: string) => void }

function CustomerPicker({ value, onChange }: PickerProps) {
  const { active, listProps, optionProps } = useListbox({ label: 'Customer city', options: cities, value, onChange })
  return (
    <div {...listProps}>
      {cities.map((city, i) => (
        <div key={city} {...optionProps(i)} data-active={i === active}>{city}</div>
      ))}
    </div>
  )
}

function KitchenPicker({ value, onChange }: PickerProps) {
  const { active, listProps, optionProps } = useListbox({ label: 'Kitchen city', options: cities, value, onChange })
  return (
    <div {...listProps} style={{ display: 'flex', gap: 10, maxWidth: 'none', border: 0, background: 'none' }}>
      {cities.map((city, i) => (
        <div key={city} {...optionProps(i)} className="card" style={{ fontSize: 20, borderColor: i === active ? '#c2410c' : undefined }}>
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
