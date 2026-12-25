import { useState } from 'react'

type Item = { id: string; label: string; content: string }

function Tabs({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]!.id)
  return (
    <>
      <div role="tablist" className="row">
        {items.map((item) => (
          <button key={item.id} role="tab" id={`tab-${item.id}`} aria-controls={`panel-${item.id}`} aria-selected={item.id === active} onClick={() => setActive(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
        <p>{items.find((item) => item.id === active)!.content}</p>
      </div>
    </>
  )
}

export default function App() {
  return (
    <>
      <h1>Paneer thali</h1>
      <Tabs
        items={[
          { id: 'ingredients', label: 'Ingredients', content: 'Paneer, dal, rice, two rotis.' },
          { id: 'reviews', label: 'Reviews', content: '"Like at home."' },
        ]}
      />
      <button>Order</button>
    </>
  )
}
