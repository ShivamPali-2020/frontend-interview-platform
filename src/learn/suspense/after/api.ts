function slowly<T>(ms: number, value: T) {
  let promise: Promise<T> | undefined
  // The same promise for every caller. A query library does this for you.
  return () => (promise ??= new Promise((resolve) => setTimeout(() => resolve(value), ms)))
}

export const getDishes = slowly(400, ['Rajma chawal', 'Paneer thali', 'Veg biryani'])
export const getOffers = slowly(1100, ['Two thalis for ₹300', 'Free soup until noon'])
export const getReviews = slowly(1900, ['"Like at home." Asha', '"Too much ghee. Perfect." Ravi'])
