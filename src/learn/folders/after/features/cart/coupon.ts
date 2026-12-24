export const COUPON_PERCENT = 10

export const withCoupon = (sum: number) => sum - (sum * COUPON_PERCENT) / 100
