// Whole cents everywhere. Only the display divides.
export const formatPrice = (cents: number) => `€${(cents / 100).toFixed(2)}`

const COUPONS: Record<string, number> = { SAVE10: 10 }

export const findCoupon = (code: string) => COUPONS[code.trim().toUpperCase()]
export const discountOf = (subtotal: number, percent: number) => Math.round((subtotal * percent) / 100)
