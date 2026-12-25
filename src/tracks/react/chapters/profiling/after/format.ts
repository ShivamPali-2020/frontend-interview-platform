// A formatter knows a lot: language, currency, calendar, time zone. Making one is expensive, using it is cheap.
const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const clock = new Intl.DateTimeFormat('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })

/** 1250 becomes "₹1,250". */
export const price = (rupees: number) => rupee.format(rupees)

/** The time of day in our kitchens, also if somebody looks at it from abroad: "10:24 am". */
export const time = (date: Date) => clock.format(date)
