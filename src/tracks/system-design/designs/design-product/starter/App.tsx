import { useEffect, useState } from 'react'
import { getDelivery, getOffers, getProduct, getReviews, type Delivery, type Product } from './api'

type Page = { product: Product; delivery: Delivery; offers: string[]; reviews: string[] }

export default function App() {
  const [page, setPage] = useState<Page>()

  useEffect(() => {
    async function load() {
      // TODO: four answers, one after the other. If one of them fails, there is no page at all.
      const product = await getProduct()
      const delivery = await getDelivery()
      const offers = await getOffers()
      const reviews = await getReviews()
      setPage({ product, delivery, offers, reviews })
    }
    load()
  }, [])

  if (!page) return <p className="p-8">Loading…</p>
  return (
    <main className="mx-auto max-w-md space-y-6 p-8">
      <section aria-label="Product">
        <h1 className="text-2xl font-semibold">{page.product.name}</h1>
        <p className="text-xl">₹{page.product.price.toLocaleString('en-IN')}</p>
      </section>
      <button className="rounded-full bg-black px-5 py-2 text-white disabled:opacity-40">Add to cart</button>
      <section aria-label="Delivery">Arrives in {page.delivery.days} days</section>
      <section aria-label="Offers">
        <ul className="list-disc pl-5">{page.offers.map((offer) => <li key={offer}>{offer}</li>)}</ul>
      </section>
      <section aria-label="Reviews">
        <ul className="list-disc pl-5">{page.reviews.map((review) => <li key={review}>{review}</li>)}</ul>
      </section>
    </main>
  )
}
