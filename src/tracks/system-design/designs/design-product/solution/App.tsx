import { getDelivery, getOffers, getProduct, getReviews, OFFER_BUDGET } from './api'
import { Part } from './Part'
import { usePart } from './usePart'

const List = ({ items }: { items: string[] }) => <ul className="list-disc pl-5">{items.map((item) => <li key={item}>{item}</li>)}</ul>

export default function App() {
  const product = usePart(getProduct)
  const delivery = usePart(getDelivery)
  const offers = usePart(getOffers, { within: OFFER_BUDGET })
  // Everything that helps to buy comes first. Then the line is free.
  const reviews = usePart(getReviews, { when: product.settled && delivery.settled && offers.settled })

  return (
    <main className="mx-auto max-w-md space-y-6 p-8">
      <Part name="Product" part={product}>
        {({ name, price }) => (
          <>
            <h1 className="text-2xl font-semibold">{name}</h1>
            <p className="text-xl">₹{price.toLocaleString('en-IN')}</p>
          </>
        )}
      </Part>
      <button disabled={product.state !== 'ready'} className="rounded-full bg-black px-5 py-2 text-white disabled:opacity-40">Add to cart</button>
      <Part name="Delivery" part={delivery}>{({ days }) => <p>Arrives in {days} days</p>}</Part>
      <Part name="Offers" part={offers} otherwise={<p>No offers right now</p>}>{(items) => <List items={items} />}</Part>
      <Part name="Reviews" part={reviews}>{(items) => <List items={items} />}</Part>
    </main>
  )
}
