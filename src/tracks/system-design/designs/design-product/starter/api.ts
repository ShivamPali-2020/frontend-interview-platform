export type Product = { name: string; price: number }
export type Delivery = { days: number }

/** The longest time that somebody waits for an offer, in milliseconds. */
export const OFFER_BUDGET = 1000

/** Like a slow line. Now and then, a service is down. */
async function answer<T>(what: string, time: number, value: T): Promise<T> {
  console.log(`asked for the ${what}`)
  await new Promise((resolve) => setTimeout(resolve, time * (0.7 + Math.random())))
  if (Math.random() < 0.15) throw new Error(`The ${what} service is down`)
  return value
}

export const getProduct = () => answer<Product>('product', 400, { name: 'Banarasi sari, blue', price: 4999 })
export const getDelivery = () => answer<Delivery>('delivery', 600, { days: 3 })
export const getOffers = () => answer<string[]>('offers', 900, ['₹500 off with a RuPay card', 'Two saris: free delivery'])
export const getReviews = () => answer<string[]>('reviews', 1200, ['The blue is even deeper than in the photo.', 'My mother does not want to take it off.'])
